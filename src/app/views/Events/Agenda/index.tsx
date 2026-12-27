import { Icon } from '#ui'
import * as eventsData from '../data.ts'
import { eventDetailHref } from '../query.ts'
import * as agendaBrowser from './browser.ts'
import * as css from './style.css'

import type { TempoEvent } from '../data.ts'

interface AgendaProps {
  featured: TempoEvent | null
  groupedAgenda: { key: string; items: TempoEvent[] }[]
  nowMs: number
  todayKey: string
}

export function Agenda({
  featured,
  groupedAgenda,
  nowMs,
  todayKey
}: AgendaProps) {
  const featuredCountdown = featured
    ? eventsData.formatCountdown(featured, nowMs)
    : null
  const featuredStart = featured ? new Date(featured.start) : null

  return (
    <section
      class={css.stage}
      id='ev-view-agenda'
      aria-label='Event agenda'
    >
      <div class={css.agendaWrap} id='ev-agenda-wrap'>
        {featured && featuredCountdown && featuredStart ? (
          <article
            class={css.hero}
            id='ev-next-hero'
            data-select-event={featured.id}
            onclick={agendaBrowser.handleClick}
          >
            <div class={css.heroMedia}>
              <img
                src={featured.image}
                alt={featured.title}
                loading='eager'
                referrerPolicy='no-referrer'
              />
            </div>
            <div class={css.heroCopy}>
              <div class={css.eyebrow}>
                <span
                  class={css.fmtDot}
                  data-format={featured.format}
                />
                <span>{eventsData.FORMAT_META[featured.format].label}</span>
                <span aria-hidden='true'>·</span>
                <span>{featured.topic}</span>
                <span aria-hidden='true'>·</span>
                <span class={css.heroCountdown}>
                  {featuredCountdown.label}
                </span>
              </div>
              <h1 class={css.heroTitle}>{featured.title}</h1>
              <p class={css.heroExcerpt}>
                {eventsData.extractSummary(featured.desc, 155)}
              </p>
              <div class={css.heroMeta}>
                <span>
                  {eventsData.formatShortDate(featuredStart, 'UTC')} ·{' '}
                  {eventsData.formatTimeOnly(featuredStart, 'UTC', '24')}{' '}
                  {eventsData.tzShortLabel('UTC', featuredStart)}
                </span>
                {featured.city ? (
                  <>
                    <span aria-hidden='true'>·</span>
                    <span>
                      {featured.venue}, {featured.city}
                    </span>
                  </>
                ) : null}
                <span aria-hidden='true'>·</span>
                <span>{featured.price}</span>
              </div>
              <div class={css.heroActions}>
                <button
                  type='button'
                  class={css.primaryBtn}
                  data-quick-rsvp={featured.id}
                >
                  <Icon name='check' size={14} />
                  <span>Going</span>
                </button>
                <a
                  href={eventDetailHref(featured.id)}
                  class={css.ghostBtn}
                >
                  View details
                </a>
              </div>
            </div>
          </article>
        ) : null}

        <div
          class={css.agendaGroups}
          id='ev-agenda-groups'
          onclick={agendaBrowser.handleClick}
        >
          {groupedAgenda.map((group) => (
            <section key={group.key} class={css.dayGroup}>
              <h2 class={css.dayHeading}>
                {eventsData.formatDayHeading(group.key, todayKey)}
              </h2>
              <div class={css.dayList}>
                {group.items.map((ev) => {
                  const dt = new Date(ev.start)
                  const full = eventsData.isEventFull(ev)
                  const left = eventsData.seatsRemaining(ev)
                  const host = eventsData.MEMBERS[ev.hostId]
                  return (
                    <a
                      key={ev.id}
                      href={eventDetailHref(ev.id)}
                      class={css.row}
                      data-selected={ev.id === featured?.id ? 'true' : undefined}
                      data-select-event={ev.id}
                    >
                      <div class={css.rowTime}>
                        <time dateTime={ev.start}>
                          {eventsData.formatTimeOnly(dt, 'UTC', '24')}
                        </time>
                        <small>
                          {eventsData.formatDuration(ev.durationMin)}
                        </small>
                      </div>
                      <div class={css.rowMain}>
                        <div class={css.rowEyebrow}>
                          <span
                            class={css.fmtDot}
                            data-format={ev.format}
                          />
                          <span>{eventsData.FORMAT_META[ev.format].label}</span>
                          <span aria-hidden='true'>·</span>
                          <span>{ev.topic}</span>
                          {full ? (
                            <>
                              <span aria-hidden='true'>·</span>
                              <span class={css.warnText}>
                                Waitlist
                              </span>
                            </>
                          ) : null}
                        </div>
                        <h3 class={css.rowTitle}>{ev.title}</h3>
                        <p class={css.rowMeta}>
                          {ev.city
                            ? `${ev.venue ?? ''} · ${ev.city}`
                            : (ev.platform ?? 'Online')}
                          {host ? ` · ${host.name}` : ''}
                          {!eventsData.isEventFree(ev) ? ` · ${ev.price}` : ''}
                          {ev.access.length > 0
                            ? ` · ${ev.access
                                .slice(0, 2)
                                .map(
                                  (a) => eventsData.ACCESS_META[a]?.label ?? a
                                )
                                .join(' · ')}`
                            : ''}
                        </p>
                      </div>
                      <div class={css.rowSide}>
                        <span class={css.rowCap}>
                          {ev.goingCount}
                          {ev.capacity > 0 ? `/${ev.capacity}` : ''}
                        </span>
                        <small>
                          {full
                            ? 'Full'
                            : left !== null
                              ? `${left} left`
                              : 'Open'}
                        </small>
                      </div>
                    </a>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        <div
          class={css.empty}
          id='ev-agenda-empty'
          hidden={groupedAgenda.length > 0}
        >
          <Icon name='calendar-blank' size={24} />
          <h3>No events match these filters</h3>
          <p>Try widening your format, city, or search query.</p>
          <a href='/events' class={css.ghostBtn}>
            Reset filters
          </a>
        </div>
      </div>
    </section>
  )
}
