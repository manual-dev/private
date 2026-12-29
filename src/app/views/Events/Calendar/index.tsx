import { Icon } from '#ui'
import { DEFAULT_EVENTS_QUERY, buildEventsHref, eventDetailHref } from '../href.ts'
import {
  addDaysKey,
  formatDayHeading,
  formatMonthTitle,
  formatTimeOnly,
  getMonthGridCells,
  getParts,
  getWeekStartKey,
  layoutOverlaps
} from '../utils.ts'
import { HOUR_PX } from '../meta.ts'
import { openHostModalForDate } from '../browser.ts'
import * as css from './style.css'

import type { EventsQueryState } from '../href.ts'
import type { TempoEvent } from '../types.ts'

export function MonthView({
  events = [],
  todayKey = '2026-12-01',
  year = 2026,
  month = 12,
  query = DEFAULT_EVENTS_QUERY,
  visible = false
}: {
  events?: TempoEvent[]
  todayKey?: string
  year?: number
  month?: number
  query?: EventsQueryState
  visible?: boolean
}) {
  const days = query.weekStart === 0
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const byDay = new Map<string, TempoEvent[]>()
  for (const ev of events) {
    const key = getParts(new Date(ev.start), query.tz).key
    const arr = byDay.get(key)
    if (arr) {
      arr.push(ev)
    } else {
      byDay.set(key, [ev])
    }
  }
  const cells = getMonthGridCells(year, month, query.weekStart, todayKey)
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}-`
  const monthCount = events.filter((ev) =>
    getParts(new Date(ev.start), query.tz).key.startsWith(monthPrefix)
  ).length
  const selectedDay = query.day || todayKey
  const selectedDayEvents = query.day ? (byDay.get(query.day) ?? []) : []

  return (
    <section
      class={css.stage}
      id='ev-view-month'
      aria-label='Month calendar'
      hidden={!visible}
    >
      <div class={css.monthWrap}>
        <div class={css.monthMeta}>
          <span id='ev-month-stat'>
            {visible
              ? `${monthCount} events in ${formatMonthTitle(year, month)}`
              : ''}
          </span>
          <div class={css.legend}>
            <span>
              <i class={css.fmtDot} data-format='virtual' /> Virtual
            </span>
            <span>
              <i class={css.fmtDot} data-format='physical' /> In-person
            </span>
            <span>
              <i class={css.fmtDot} data-format='hybrid' /> Hybrid
            </span>
          </div>
        </div>
        <div class={css.monthWeekdays} id='ev-month-weekdays'>
          {visible
            ? days.map((d) => (
                <div key={d} class={css.monthWd}>
                  {d}
                </div>
              ))
            : null}
        </div>
        <div
          class={css.monthGrid}
          id='ev-month-grid'
        >
          {visible
            ? cells.map((cell) => {
                const items = byDay.get(cell.key) ?? []
                const shown = items.slice(0, 3)
                const overflow = items.length - shown.length
                return (
                  <div
                    key={cell.key}
                    class={css.dayCell}
                    data-outside={cell.inMonth ? 'false' : 'true'}
                    data-today={cell.isToday ? 'true' : 'false'}
                    data-selected={cell.key === selectedDay ? 'true' : 'false'}
                    data-select-day={cell.key}
                  >
                    <div class={css.dayCellHead}>
                      <a
                        href={buildEventsHref(query, { day: cell.key }, '/events/month')}
                        class={css.dayNum}
                      >
                        {cell.day}
                      </a>
                      <button
                        type='button'
                        class={css.dayAdd}
                        data-host-date={cell.key}
                        aria-label={`Host event on ${cell.key}`}
                        onclick={openHostModalForDate}
                      >
                        <Icon name='plus' size={12} />
                      </button>
                    </div>
                    {shown.map((ev) => {
                      const dt = new Date(ev.start)
                      const tip = `${formatTimeOnly(dt, query.tz, query.hourFmt)} · ${ev.title}`
                      return (
                        <a
                          key={ev.id}
                          href={eventDetailHref(ev.id)}
                          class={css.calEv}
                          data-select-event={ev.id}
                          title={tip}
                        >
                          <span class={css.fmtDot} data-format={ev.format} />
                          <span>{ev.title}</span>
                        </a>
                      )
                    })}
                    {overflow > 0 ? (
                      <a
                        href={buildEventsHref(query, { day: cell.key }, '/events/month')}
                        class={css.calMore}
                        data-select-day={cell.key}
                      >
                        +{overflow} more
                      </a>
                    ) : null}
                  </div>
                )
              })
            : null}
        </div>
        {visible && query.day ? (
          <div class={css.dayStrip} id='ev-day-strip'>
            <strong>{formatDayHeading(query.day, todayKey)}</strong>
            {selectedDayEvents.length === 0 ? (
              <span>No events scheduled on this day.</span>
            ) : (
              selectedDayEvents.map((ev) => (
                <a
                  key={ev.id}
                  href={eventDetailHref(ev.id)}
                  class={css.calEv}
                >
                  <span class={css.fmtDot} data-format={ev.format} />
                  <span>
                    {formatTimeOnly(new Date(ev.start), query.tz, query.hourFmt)} · {ev.title}
                  </span>
                </a>
              ))
            )}
          </div>
        ) : (
          <div class={css.dayStrip} id='ev-day-strip' hidden />
        )}
      </div>
    </section>
  )
}

export function WeekView({
  events = [],
  todayKey = '2026-12-01',
  query = DEFAULT_EVENTS_QUERY,
  visible = false
}: {
  events?: TempoEvent[]
  todayKey?: string
  query?: EventsQueryState
  visible?: boolean
}) {
  const startKey = getWeekStartKey(todayKey, query.weekStart)
  const weekKeys = Array.from({ length: 7 }, (_, i) =>
    addDaysKey(startKey, i)
  )
  const wdFmt = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC'
  })

  return (
    <section
      class={css.stage}
      id='ev-view-week'
      aria-label='Week calendar'
      hidden={!visible}
    >
      <div class={css.weekWrap}>
        <div class={css.weekHead} id='ev-week-head'>
          {visible ? (
            <>
              <div class={css.weekDh}>
                <span>{query.tz === 'UTC' ? 'UTC' : query.tz.split('/').pop()?.replace(/_/g, ' ')}</span>
              </div>
              {weekKeys.map((k) => {
                const [y = 2026, m = 12, d = 1] = k.split('-').map(Number)
                const lbl = wdFmt.format(new Date(Date.UTC(y, m - 1, d, 12)))
                return (
                  <div
                    key={k}
                    class={css.weekDh}
                    data-today={k === todayKey ? 'true' : 'false'}
                  >
                    <span>{lbl}</span>
                    <b>{d}</b>
                  </div>
                )
              })}
            </>
          ) : null}
        </div>
        <div class={css.weekScroll} id='ev-week-scroll'>
          <div class={css.weekBody}>
            <div class={css.weekHours} id='ev-week-hours'>
              {visible
                ? Array.from({ length: 24 }, (_, h) => (
                    <div key={String(h)} class={css.weekHourLbl}>
                      {query.hourFmt === '12'
                        ? `${h % 12 || 12} ${h >= 12 ? 'PM' : 'AM'}`
                        : `${String(h).padStart(2, '0')}:00`}
                    </div>
                  ))
                : null}
            </div>
            <div class={css.weekCols} id='ev-week-cols'>
              {visible
                ? weekKeys.map((key) => {
                    const dayItems = events
                      .filter(
                        (ev) => getParts(new Date(ev.start), query.tz).key === key
                      )
                      .map((ev) => {
                        const p = getParts(new Date(ev.start), query.tz)
                        const startMin = p.hour * 60 + p.minute
                        return {
                          ev,
                          startMin,
                          endMin: startMin + Math.max(30, ev.durationMin)
                        }
                      })
                    const placed = layoutOverlaps(dayItems)
                    return (
                      <div key={key} class={css.weekCol} data-week-col={key}>
                        {placed.map((item) => {
                          const top = (item.startMin / 60) * HOUR_PX
                          const height = Math.max(
                            26,
                            ((item.endMin - item.startMin) / 60) * HOUR_PX
                          )
                          const widthPct = 100 / item.cols
                          const leftPct = widthPct * item.col
                          return (
                            <a
                              key={item.ev.id}
                              href={eventDetailHref(item.ev.id)}
                              class={css.wkBlock}
                              data-format={item.ev.format}
                              data-select-event={item.ev.id}
                              style={`top:${top}px;height:${height}px;left:calc(${leftPct}% + 2px);width:calc(${widthPct}% - 4px)`}
                            >
                              <strong>{item.ev.title}</strong>
                              <small>
                                {formatTimeOnly(
                                  new Date(item.ev.start),
                                  query.tz,
                                  query.hourFmt
                                )}
                              </small>
                            </a>
                          )
                        })}
                      </div>
                    )
                  })
                : null}
            </div>
            <div class={css.weekNow} id='ev-week-now' hidden />
          </div>
        </div>
      </div>
    </section>
  )
}
