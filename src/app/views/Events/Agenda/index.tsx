import { Icon } from '#ui'
import * as api from './api.ts'
import * as css from './style.css'

import type { AgendaEvent } from './api.ts'

interface AgendaQuery {
  tz: string
  hourFmt: '12' | '24'
}

const DEFAULT_QUERY: AgendaQuery = { tz: 'UTC', hourFmt: '24' }

const FORMAT_LABELS = {
  virtual: 'Virtual',
  physical: 'In-person',
  hybrid: 'Hybrid'
} as const

const ACCESS_LABELS: Record<string, string> = {
  'step-free': 'Step-free access',
  'captions': 'Live captions',
  'quiet-corner': 'Quiet corner',
  'child-friendly': 'Child-friendly'
}

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

function eventDetailHref(id: string): string {
  return `/events/${encodeURIComponent(id)}`
}

function extractSummary(text: string, maxChars = 140): string {
  const clean = text.trim().replaceAll(/\s+/g, ' ')
  if (clean.length <= maxChars) {
    return clean
  }
  const sliced = clean.slice(0, maxChars)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

function formatDuration(min: number): string {
  if (min < 60) {
    return `${min}m`
  }
  const h = Math.floor(min / 60)
  const rem = min % 60
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`
}

function formatCountdown(ev: AgendaEvent, nowMs: number): string {
  const startMs = new Date(ev.start).getTime()
  const endMs = startMs + ev.durationMin * 60000
  if (nowMs >= startMs && nowMs < endMs) {
    return `Live · ${formatDuration(Math.max(1, Math.round((endMs - nowMs) / 60000)))} left`
  }
  if (nowMs >= endMs) {
    return 'Ended'
  }
  const diffMin = Math.max(1, Math.round((startMs - nowMs) / 60000))
  if (diffMin < 60) {
    return `In ${diffMin}m`
  }
  const diffH = Math.floor(diffMin / 60)
  const remM = diffMin % 60
  if (diffH < 24) {
    return remM > 0 ? `In ${diffH}h ${remM}m` : `In ${diffH}h`
  }
  const days = Math.floor(diffH / 24)
  const remH = diffH % 24
  return days <= 3 && remH > 0
    ? `In ${days}d ${remH}h`
    : `In ${days}d`
}

function addDaysKey(dateKey: string, delta: number): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0, 0))
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`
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

function formatShortDate(date: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: tz
  }).format(date)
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

function tzShortLabel(tz: string, date: Date): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'short'
    }).formatToParts(date)
    const found = parts.find((p) => p.type === 'timeZoneName')?.value
    return found || tz.split('/').pop()?.replaceAll('_', ' ') || 'UTC'
  } catch {
    return tz.split('/').pop()?.replaceAll('_', ' ') || 'UTC'
  }
}

function isEventFree(ev: AgendaEvent): boolean {
  return ev.price.toLowerCase().includes('free')
}

function isEventFull(ev: AgendaEvent): boolean {
  return ev.capacity > 0 && ev.goingCount >= ev.capacity
}

function seatsRemaining(ev: AgendaEvent): number | null {
  if (ev.capacity <= 0) {
    return null
  }
  return Math.max(0, ev.capacity - ev.goingCount)
}

interface AgendaProps {
  featured: AgendaEvent | null
  groupedAgenda: { key: string; items: AgendaEvent[] }[]
  nowMs: number
  todayKey: string
  query?: AgendaQuery
}

export async function Agenda({
  featured,
  groupedAgenda,
  nowMs,
  todayKey,
  query = DEFAULT_QUERY
}: AgendaProps) {
  const [members, rsvps, savedIds] = await Promise.all([
    api.listAgendaMembers(),
    api.listAgendaRsvps(),
    api.listAgendaSavedIds()
  ])
  const featuredCountdown = featured
    ? formatCountdown(featured, nowMs)
    : null
  const featuredStart = featured ? new Date(featured.start) : null
  const featuredRsvp = featured ? rsvps[featured.id] : undefined
  const featuredGoing = featuredRsvp?.status === 'going'
  const featuredSaved = featured
    ? savedIds.includes(featured.id)
    : false

  return (
    <section
      class={css.stage}
      id='ev-view-agenda'
      aria-label='Event agenda'
    >
      <div
        class={css.agendaWrap}
        id='ev-agenda-wrap'
      >
        {featured && featuredCountdown && featuredStart ? (
          <article
            class={css.hero}
            id='ev-next-hero'
            data-select-event={featured.id}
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
                <span>{FORMAT_LABELS[featured.format]}</span>
                <span aria-hidden='true'>·</span>
                <span>{featured.topic}</span>
                <span aria-hidden='true'>·</span>
                <span class={css.heroCountdown}>
                  {featuredCountdown}
                </span>
              </div>
              <h1 class={css.heroTitle}>{featured.title}</h1>
              <p class={css.heroExcerpt}>
                {extractSummary(featured.desc, 155)}
              </p>
              <div class={css.heroMeta}>
                <span>
                  {formatShortDate(featuredStart, query.tz)} ·{' '}
                  {formatTimeOnly(
                    featuredStart,
                    query.tz,
                    query.hourFmt
                  )}{' '}
                  {tzShortLabel(query.tz, featuredStart)}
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
                  action={api.toggleEventRsvp}
                  data={{ eventId: featured.id }}
                  class={css.actionPrimary}
                  data-active={featuredGoing ? 'true' : 'false'}
                >
                  <Icon
                    name='check'
                    size={14}
                  />
                  <span>
                    {featuredGoing ? 'Going' : 'RSVP going'}
                  </span>
                </button>
                <button
                  action={api.toggleSavedEvent}
                  data={{ eventId: featured.id }}
                  class={css.actionGhost}
                  data-active={featuredSaved ? 'true' : 'false'}
                >
                  <Icon
                    name='bookmark-simple'
                    weight={featuredSaved ? 'fill' : 'regular'}
                    size={14}
                  />
                  <span>{featuredSaved ? 'Saved' : 'Save'}</span>
                </button>
                <a
                  href={eventDetailHref(featured.id)}
                  class={css.actionGhost}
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
        >
          {groupedAgenda.map((group) => (
            <section
              key={group.key}
              class={css.dayGroup}
            >
              <h2 class={css.dayHeading}>
                {formatDayHeading(group.key, todayKey)}
              </h2>
              <div class={css.dayList}>
                {group.items.map((ev) => {
                  const dt = new Date(ev.start)
                  const full = isEventFull(ev)
                  const left = seatsRemaining(ev)
                  const host = members[ev.hostId]
                  return (
                    <a
                      key={ev.id}
                      href={eventDetailHref(ev.id)}
                      class={css.row}
                      data-selected={
                        ev.id === featured?.id ? 'true' : undefined
                      }
                      data-select-event={ev.id}
                    >
                      <div class={css.rowTime}>
                        <time dateTime={ev.start}>
                          {formatTimeOnly(
                            dt,
                            query.tz,
                            query.hourFmt
                          )}
                        </time>
                        <small>
                          {formatDuration(ev.durationMin)}
                        </small>
                      </div>
                      <div class={css.rowMain}>
                        <div class={css.rowEyebrow}>
                          <span
                            class={css.fmtDot}
                            data-format={ev.format}
                          />
                          <span>{FORMAT_LABELS[ev.format]}</span>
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
                          {!isEventFree(ev) ? ` · ${ev.price}` : ''}
                          {ev.access.length > 0
                            ? ` · ${ev.access
                                .slice(0, 2)
                                .map((a) => ACCESS_LABELS[a] ?? a)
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
                          {full ? 'Full' : null}
                          {!full && left !== null
                            ? `${left} left`
                            : null}
                          {!full && left === null ? 'Open' : null}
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
          class={css.emptyNotice}
          id='ev-agenda-empty'
          hidden={groupedAgenda.length > 0}
        >
          <Icon
            name='calendar-blank'
            size={24}
          />
          <h3>No events match these filters</h3>
          <p>Try widening your format, city, or search query.</p>
          <a
            href='/events'
            class={css.actionGhost}
          >
            Reset filters
          </a>
        </div>
      </div>
    </section>
  )
}
