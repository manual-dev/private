import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

const HOUR_PX = 56
const DEFAULT_YEAR = 2026
const DEFAULT_MONTH = 12

interface CalendarEvent {
  id: string
  title: string
  format: 'virtual' | 'physical' | 'hybrid'
  start: string
  durationMin: number
}

interface CalendarQuery {
  format: string
  city: string
  topic: string
  saved: boolean
  free: boolean
  showPast: boolean
  openOnly: boolean
  weekStart: 0 | 1
  hourFmt: '12' | '24'
  year: number
  month: number
  tz: string
  day: string
}

const DEFAULT_QUERY: CalendarQuery = {
  format: 'all',
  city: 'all',
  topic: 'all',
  saved: false,
  free: false,
  showPast: false,
  openOnly: false,
  weekStart: 1,
  hourFmt: '24',
  year: DEFAULT_YEAR,
  month: DEFAULT_MONTH,
  tz: 'UTC',
  day: ''
}

interface OverlapItem {
  ev: CalendarEvent
  startMin: number
  endMin: number
  col?: number
}

interface PlacedItem extends OverlapItem {
  col: number
  cols: number
}

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

function eventDetailHref(id: string): string {
  return `/events/${encodeURIComponent(id)}`
}

function buildEventsHref(
  query: CalendarQuery,
  overrides: Partial<CalendarQuery> = {},
  basePath = '/events'
): string {
  const next = { ...query, ...overrides }
  const sp = new URLSearchParams()
  if (next.format && next.format !== 'all') {
    sp.set('format', next.format)
  }
  if (next.city && next.city !== 'all') {
    sp.set('city', next.city)
  }
  if (next.topic && next.topic !== 'all') {
    sp.set('topic', next.topic)
  }
  if (next.saved) {
    sp.set('saved', '1')
  }
  if (next.free) {
    sp.set('free', '1')
  }
  if (next.showPast) {
    sp.set('past', '1')
  }
  if (next.openOnly) {
    sp.set('open', '1')
  }
  if (next.weekStart === 0) {
    sp.set('weekStart', '0')
  }
  if (next.hourFmt === '12') {
    sp.set('hourFmt', '12')
  }
  if (next.year !== DEFAULT_YEAR) {
    sp.set('year', String(next.year))
  }
  if (next.month !== DEFAULT_MONTH) {
    sp.set('month', String(next.month))
  }
  if (next.tz && next.tz !== 'UTC') {
    sp.set('tz', next.tz)
  }
  if (next.day && basePath === '/events/month') {
    sp.set('day', next.day)
  }
  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

function getParts(date: Date, tz: string) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  })
  const out: Record<string, string> = {}
  for (const p of fmt.formatToParts(date)) {
    if (p.type !== 'literal') {
      out[p.type] = p.value
    }
  }
  const year = Number(out.year ?? 2026)
  const month = Number(out.month ?? 1)
  const day = Number(out.day ?? 1)
  const rawHour = Number(out.hour ?? 0)
  return {
    year,
    month,
    day,
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(out.minute ?? 0),
    key: `${year}-${pad2(month)}-${pad2(day)}`
  }
}

function formatTimeOnly(
  date: Date,
  tz: string,
  hourFmt: '12' | '24'
): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: hourFmt === '12' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: hourFmt === '12'
    }).format(date)
  } catch {
    return `${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}`
  }
}

function addDaysKey(dateKey: string, delta: number): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0, 0))
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`
}

function dayOfWeekFromKey(dateKey: string): number {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay()
}

function getWeekStartKey(dateKey: string, weekStart = 1): string {
  const dow = dayOfWeekFromKey(dateKey)
  return addDaysKey(dateKey, -((dow - weekStart + 7) % 7))
}

function formatDayHeading(dateKey: string, todayKey: string): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const label = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(dt)
  if (dateKey === todayKey) {
    return `Today · ${label}`
  }
  if (dateKey === addDaysKey(todayKey, 1)) {
    return `Tomorrow · ${label}`
  }
  if (dateKey === addDaysKey(todayKey, -1)) {
    return `Yesterday · ${label}`
  }
  return label
}

function formatMonthTitle(year: number, month: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)))
}

function getMonthGridCells(
  year: number,
  month: number,
  weekStart: number,
  todayKey: string
) {
  const firstKey = `${year}-${pad2(month)}-01`
  const lead = (dayOfWeekFromKey(firstKey) - weekStart + 7) % 7
  const startKey = addDaysKey(firstKey, -lead)
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const totalCells = Math.ceil((lead + daysInMonth) / 7) * 7
  const cells: {
    key: string
    day: number
    inMonth: boolean
    isToday: boolean
  }[] = []
  for (let i = 0; i < totalCells; i++) {
    const key = addDaysKey(startKey, i)
    const [cy = year, cm = month, cd = 1] = key.split('-').map(Number)
    cells.push({
      key,
      day: cd,
      inMonth: cy === year && cm === month,
      isToday: key === todayKey
    })
  }
  return cells
}

function layoutOverlaps(items: OverlapItem[]): PlacedItem[] {
  if (items.length === 0) {
    return []
  }
  const sorted = items
    .slice()
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin)
  const placed: PlacedItem[] = []
  let cluster: OverlapItem[] = []
  let clusterEnd = -1

  const flushCluster = () => {
    if (cluster.length === 0) {
      return
    }
    const colEnds: number[] = []
    for (const item of cluster) {
      let assigned = -1
      for (let i = 0; i < colEnds.length; i++) {
        if ((colEnds[i] ?? 0) <= item.startMin) {
          assigned = i
          break
        }
      }
      if (assigned === -1) {
        assigned = colEnds.length
        colEnds.push(item.endMin)
      } else {
        colEnds[assigned] = item.endMin
      }
      item.col = assigned
    }
    const cols = Math.max(1, colEnds.length)
    for (const item of cluster) {
      placed.push({ ...item, col: item.col ?? 0, cols })
    }
    cluster = []
    clusterEnd = -1
  }

  for (const item of sorted) {
    if (cluster.length > 0 && item.startMin >= clusterEnd) {
      flushCluster()
    }
    cluster.push({ ...item })
    clusterEnd = Math.max(clusterEnd, item.endMin)
  }
  flushCluster()
  return placed
}

export function MonthView({
  events = [],
  todayKey = '2026-12-01',
  year = DEFAULT_YEAR,
  month = DEFAULT_MONTH,
  query = DEFAULT_QUERY,
  visible = false
}: {
  events?: CalendarEvent[]
  todayKey?: string
  year?: number
  month?: number
  query?: CalendarQuery
  visible?: boolean
}) {
  const days =
    query.weekStart === 0
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const byDay = new Map<string, CalendarEvent[]>()
  for (const ev of events) {
    const key = getParts(new Date(ev.start), query.tz).key
    const arr = byDay.get(key)
    if (arr) {
      arr.push(ev)
    } else {
      byDay.set(key, [ev])
    }
  }
  const cells = getMonthGridCells(
    year,
    month,
    query.weekStart,
    todayKey
  )
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}-`
  const monthCount = events.filter((ev) =>
    getParts(new Date(ev.start), query.tz).key.startsWith(monthPrefix)
  ).length
  const selectedDay = query.day || todayKey
  const selectedDayEvents = query.day
    ? (byDay.get(query.day) ?? [])
    : []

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
              <i
                class={css.fmtDot}
                data-format='virtual'
              />{' '}
              Virtual
            </span>
            <span>
              <i
                class={css.fmtDot}
                data-format='physical'
              />{' '}
              In-person
            </span>
            <span>
              <i
                class={css.fmtDot}
                data-format='hybrid'
              />{' '}
              Hybrid
            </span>
          </div>
        </div>
        <div
          class={css.monthWeekdays}
          id='ev-month-weekdays'
        >
          {visible
            ? days.map((d) => (
                <div
                  key={d}
                  class={css.monthWd}
                >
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
                    data-selected={
                      cell.key === selectedDay ? 'true' : 'false'
                    }
                    data-select-day={cell.key}
                  >
                    <div class={css.dayCellHead}>
                      <a
                        href={buildEventsHref(
                          query,
                          { day: cell.key },
                          '/events/month'
                        )}
                        class={css.dayNum}
                      >
                        {cell.day}
                      </a>
                      <button
                        type='button'
                        class={css.dayAdd}
                        data-host-date={cell.key}
                        aria-label={`Host event on ${cell.key}`}
                        onclick={browser.openHostModalForDate}
                      >
                        <Icon
                          name='plus'
                          size={12}
                        />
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
                          <span
                            class={css.fmtDot}
                            data-format={ev.format}
                          />
                          <span>{ev.title}</span>
                        </a>
                      )
                    })}
                    {overflow > 0 ? (
                      <a
                        href={buildEventsHref(
                          query,
                          { day: cell.key },
                          '/events/month'
                        )}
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
          <div
            class={css.dayStrip}
            id='ev-day-strip'
          >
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
                  <span
                    class={css.fmtDot}
                    data-format={ev.format}
                  />
                  <span>
                    {formatTimeOnly(
                      new Date(ev.start),
                      query.tz,
                      query.hourFmt
                    )}{' '}
                    · {ev.title}
                  </span>
                </a>
              ))
            )}
          </div>
        ) : (
          <div
            class={css.dayStrip}
            id='ev-day-strip'
            hidden
          />
        )}
      </div>
    </section>
  )
}

export function WeekView({
  events = [],
  todayKey = '2026-12-01',
  query = DEFAULT_QUERY,
  visible = false
}: {
  events?: CalendarEvent[]
  todayKey?: string
  query?: CalendarQuery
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
        <div
          class={css.weekHead}
          id='ev-week-head'
        >
          {visible ? (
            <>
              <div class={css.weekDh}>
                <span>
                  {query.tz === 'UTC'
                    ? 'UTC'
                    : query.tz.split('/').pop()?.replaceAll('_', ' ')}
                </span>
              </div>
              {weekKeys.map((k) => {
                const [y = 2026, m = 12, d = 1] = k
                  .split('-')
                  .map(Number)
                const lbl = wdFmt.format(
                  new Date(Date.UTC(y, m - 1, d, 12))
                )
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
        <div
          class={css.weekScroll}
          id='ev-week-scroll'
        >
          <div class={css.weekBody}>
            <div
              class={css.weekHours}
              id='ev-week-hours'
            >
              {visible
                ? Array.from({ length: 24 }, (_, h) => (
                    <div
                      key={String(h)}
                      class={css.weekHourLbl}
                    >
                      {query.hourFmt === '12'
                        ? `${h % 12 || 12} ${h >= 12 ? 'PM' : 'AM'}`
                        : `${String(h).padStart(2, '0')}:00`}
                    </div>
                  ))
                : null}
            </div>
            <div
              class={css.weekCols}
              id='ev-week-cols'
            >
              {visible
                ? weekKeys.map((key) => {
                    const dayItems = events
                      .filter(
                        (ev) =>
                          getParts(new Date(ev.start), query.tz)
                            .key === key
                      )
                      .map((ev) => {
                        const p = getParts(
                          new Date(ev.start),
                          query.tz
                        )
                        const startMin = p.hour * 60 + p.minute
                        return {
                          ev,
                          startMin,
                          endMin:
                            startMin + Math.max(30, ev.durationMin)
                        }
                      })
                    const placed = layoutOverlaps(dayItems)
                    return (
                      <div
                        key={key}
                        class={css.weekCol}
                        data-week-col={key}
                      >
                        {placed.map((item) => {
                          const top = (item.startMin / 60) * HOUR_PX
                          const height = Math.max(
                            26,
                            ((item.endMin - item.startMin) / 60) *
                              HOUR_PX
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
            <div
              class={css.weekNow}
              id='ev-week-now'
              hidden
            />
          </div>
        </div>
      </div>
    </section>
  )
}
