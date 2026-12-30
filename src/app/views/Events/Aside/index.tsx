import { Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

interface AsideEvent {
  id: string
  title: string
  format: 'virtual' | 'physical' | 'hybrid'
  topic: string
  start: string
  durationMin: number
  hostId: string
  city?: string
  venue?: string
  capacity: number
  goingCount: number
  image: string
  desc: string
}

interface AsideQuery {
  tz: string
  hourFmt: '12' | '24'
}

const DEFAULT_QUERY: AsideQuery = { tz: 'UTC', hourFmt: '24' }

const FORMAT_LABELS = {
  virtual: 'Virtual',
  physical: 'In-person',
  hybrid: 'Hybrid'
} as const

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

function formatDuration(min: number): string {
  if (min < 60) {
    return `${min}m`
  }
  const h = Math.floor(min / 60)
  const rem = min % 60
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`
}

function formatCountdown(ev: AsideEvent, nowMs: number): string {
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

export function AsideTabs({ goingCount }: { goingCount: number }) {
  return (
    <div
      class={css.asideTabs}
      role='tablist'
      aria-label='Inspector'
      onload={browser.setupAside}
    >
      <button
        type='button'
        role='tab'
        class={css.asideTab}
        data-aside-tab='event'
        data-active='true'
        aria-selected='true'
        onclick={browser.selectAsideTab}
      >
        Details
      </button>
      <button
        type='button'
        role='tab'
        class={css.asideTab}
        data-aside-tab='going'
        data-active='false'
        aria-selected='false'
        onclick={browser.selectAsideTab}
      >
        <span>Going</span>
        <span
          class={css.tabCount}
          id='ev-going-badge'
        >
          {goingCount}
        </span>
      </button>
    </div>
  )
}

export async function Aside({
  featured,
  nowMs,
  query = DEFAULT_QUERY
}: {
  featured: AsideEvent
  nowMs: number
  query?: AsideQuery
}) {
  const [featuredHost, events, rsvps] = await Promise.all([
    api.getAsideHost(featured.hostId),
    api.listAsideEvents(),
    api.listAsideRsvps()
  ])
  const featuredCountdown = formatCountdown(featured, nowMs)
  const featuredStart = new Date(featured.start)
  const featuredLeft =
    featured.capacity > 0
      ? Math.max(0, featured.capacity - featured.goingCount)
      : null

  return (
    <div class={css.asideBody}>
      <div
        id='ev-panel-event'
        class={css.asidePanel}
      >
        <div class={css.detCover}>
          <img
            src={featured.image}
            alt={featured.title}
            loading='eager'
            referrerPolicy='no-referrer'
          />
          <button
            type='button'
            class={css.coverZoom}
            data-lightbox-src={featured.image}
            data-lightbox-cap={featured.title}
            aria-label='Expand cover image'
            onclick={browser.openLightbox}
          >
            <Icon
              name='corners-out'
              size={14}
            />
          </button>
        </div>

        <div class={css.detBody}>
          <div class={css.detEyebrow}>
            <span
              class={css.fmtDot}
              data-format={featured.format}
            />
            <span>{FORMAT_LABELS[featured.format]}</span>
            <span aria-hidden='true'>·</span>
            <span>{featured.topic}</span>
            <span aria-hidden='true'>·</span>
            <span>{featuredCountdown}</span>
          </div>
          <h2 class={css.detTitle}>{featured.title}</h2>
          <p class={css.detDesc}>{featured.desc}</p>
          <div class={css.detMetaRow}>
            <Icon
              name='clock'
              size={14}
            />
            <span>
              {formatShortDate(featuredStart, query.tz)} ·{' '}
              {formatTimeOnly(featuredStart, query.tz, query.hourFmt)}{' '}
              ({formatDuration(featured.durationMin)})
            </span>
          </div>
          {featured.venue ? (
            <div class={css.detMetaRow}>
              <Icon
                name='map-pin'
                size={14}
              />
              <span>
                {featured.venue}, {featured.city}
              </span>
            </div>
          ) : null}
          {featuredHost ? (
            <div class={css.detMetaRow}>
              <Icon
                name='users'
                size={14}
              />
              <span>
                Hosted by {featuredHost.name} · {featured.goingCount}{' '}
                going
                {featuredLeft !== null
                  ? ` · ${featuredLeft} left`
                  : ''}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <div
        id='ev-panel-going'
        class={css.asidePanel}
        hidden
      >
        <div class={css.detBody}>
          {Object.entries(rsvps).map(([id, status]) => {
            const ev = events.find((item) => item.id === id)
            if (!ev) {
              return null
            }
            return (
              <a
                key={id}
                href={`/events/${ev.id}`}
                class={css.detMetaRow}
              >
                <span
                  class={css.fmtDot}
                  data-format={ev.format}
                />
                <span>
                  {ev.title} · {status}
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </div>
  )
}
