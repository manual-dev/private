import { Icon } from '#ui'
import * as browser from '../browser.ts'
import {
  ACCESS_META,
  FORMAT_META,
  MEMBERS,
  extractSummary,
  formatCountdown,
  formatDayHeading,
  formatDuration,
  formatShortDate,
  formatTimeOnly,
  isEventFree,
  isEventFull,
  seatsRemaining,
  tzShortLabel
} from '../data.ts'
import type { TempoEvent } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
interface AgendaProps {
  featured: TempoEvent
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
  const featuredCountdown = formatCountdown(featured, nowMs)
  const featuredStart = new Date(featured.start)

  return (
    <section
      class={parentCss.stage}
      id='ev-view-agenda'
      aria-label='Event agenda'
    >
      <div class={css.agendaWrap} id='ev-agenda-wrap'>
        <article
          class={css.hero}
          id='ev-next-hero'
          data-select-event={featured.id}
          onclick={browser.handleClick}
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
            <div class={parentCss.eyebrow}>
              <span
                class={`${parentCss.fmtDot} ${parentCss[featured.format] ?? ''}`}
              />
              <span>{FORMAT_META[featured.format].label}</span>
              <span aria-hidden='true'>·</span>
              <span>{featured.topic}</span>
              <span aria-hidden='true'>·</span>
              <span class={css.heroCountdown}>
                {featuredCountdown.label}
              </span>
            </div>
            <h1 class={css.heroTitle}>{featured.title}</h1>
            <p class={css.heroExcerpt}>
              {extractSummary(featured.desc, 155)}
            </p>
            <div class={css.heroMeta}>
              <span>
                {formatShortDate(featuredStart, 'UTC')} ·{' '}
                {formatTimeOnly(featuredStart, 'UTC', '24')}{' '}
                {tzShortLabel('UTC', featuredStart)}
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
                class={parentCss.primaryBtn}
                data-quick-rsvp={featured.id}
              >
                <Icon name='check' size={14} />
                <span>Going</span>
              </button>
              <button
                type='button'
                class={parentCss.ghostBtn}
                data-select-event={featured.id}
              >
                View details
              </button>
            </div>
          </div>
        </article>

        <div
          class={css.agendaGroups}
          id='ev-agenda-groups'
          onclick={browser.handleClick}
        >
          {groupedAgenda.map((group) => (
            <section class={css.dayGroup}>
              <h2 class={css.dayHeading}>
                {formatDayHeading(group.key, todayKey)}
              </h2>
              <div class={css.dayList}>
                {group.items.map((ev) => {
                  const dt = new Date(ev.start)
                  const full = isEventFull(ev)
                  const left = seatsRemaining(ev)
                  const host = MEMBERS[ev.hostId]
                  return (
                    <article
                      class={`${css.row}${ev.id === featured.id ? ` ${css.selected}` : ''}`}
                      data-select-event={ev.id}
                    >
                      <div class={css.rowTime}>
                        <time dateTime={ev.start}>
                          {formatTimeOnly(dt, 'UTC', '24')}
                        </time>
                        <small>
                          {formatDuration(ev.durationMin)}
                        </small>
                      </div>
                      <div class={css.rowMain}>
                        <div class={parentCss.rowEyebrow}>
                          <span
                            class={`${parentCss.fmtDot} ${parentCss[ev.format] ?? ''}`.trim()}
                          />
                          <span>{FORMAT_META[ev.format].label}</span>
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
                                .map(
                                  (a) => ACCESS_META[a]?.label ?? a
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
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        <div class={css.empty} id='ev-agenda-empty' hidden>
          <Icon name='calendar-blank' size={24} />
          <h3>No events match these filters</h3>
          <p>Try widening your format, city, or search query.</p>
          <button
            type='button'
            class={parentCss.ghostBtn}
            onclick={browser.resetFilters}
          >
            Reset filters
          </button>
        </div>
      </div>
    </section>
  )
}
