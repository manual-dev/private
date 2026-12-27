import { Icon } from '#ui'
import * as eventsData from '../data.ts'
import * as asideBrowser from './browser.ts'
import * as css from './style.css'

import type { TempoEvent } from '../data.ts'

export function AsideTabs({ goingCount }: { goingCount: number }) {
  return (
    <div
      class={css.asideTabs}
      role='tablist'
      aria-label='Inspector'
    >
      <button
        type='button'
        role='tab'
        class={css.asideTab}
        data-aside-tab='event'
        data-active='true'
        aria-selected='true'
        onclick={asideBrowser.selectAsideTab}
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
        onclick={asideBrowser.selectAsideTab}
      >
        <span>Going</span>
        <span class={css.tabCount} id='ev-going-badge'>
          {goingCount}
        </span>
      </button>
    </div>
  )
}

export function Aside({
  featured,
  nowMs
}: {
  featured: TempoEvent
  nowMs: number
}) {
  const featuredHost = eventsData.MEMBERS[featured.hostId]
  const featuredCountdown = eventsData.formatCountdown(featured, nowMs)
  const featuredStart = new Date(featured.start)
  const featuredLeft = eventsData.seatsRemaining(featured)

  return (
    <div class={css.asideBody}>
      <div
        id='ev-panel-event'
        class={css.asidePanel}
        onclick={asideBrowser.handleClick}
        onchange={asideBrowser.handleChange}
        oninput={asideBrowser.handleInput}
        onsubmit={asideBrowser.handleSubmit}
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
            onclick={asideBrowser.openLightbox}
          >
            <Icon name='corners-out' size={14} />
          </button>
        </div>

        <div class={css.detBody}>
          <div class={css.detEyebrow}>
            <span
              class={css.fmtDot}
              data-format={featured.format}
            />
            <span>{eventsData.FORMAT_META[featured.format].label}</span>
            <span aria-hidden='true'>·</span>
            <span>{featured.topic}</span>
            <span aria-hidden='true'>·</span>
            <span>{featuredCountdown.label}</span>
          </div>
          <h2 class={css.detTitle}>{featured.title}</h2>
          <p class={css.detDesc}>{featured.desc}</p>
          <div class={css.detMetaRow}>
            <Icon name='clock' size={14} />
            <span>
              {eventsData.formatShortDate(featuredStart, 'UTC')} ·{' '}
              {eventsData.formatTimeOnly(featuredStart, 'UTC', '24')} UTC (
              {eventsData.formatDuration(featured.durationMin)})
            </span>
          </div>
          {featured.venue ? (
            <div class={css.detMetaRow}>
              <Icon name='map-pin' size={14} />
              <span>
                {featured.venue}, {featured.city}
              </span>
            </div>
          ) : null}
          {featuredHost ? (
            <div class={css.detMetaRow}>
              <Icon name='users' size={14} />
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
        onclick={asideBrowser.handleClick}
        hidden
      >
        <div class={css.detBody}>
          {Object.entries(eventsData.DEFAULT_RSVPS).map(([id, rec]) => {
            const ev = eventsData.SEED_EVENTS.find((item) => item.id === id)

            if (!ev) {
              return null
            }

            return (
              <a
                key={id}
                href={`/events/${ev.id}`}
                class={css.detMetaRow}
              >
                <span class={css.fmtDot} data-format={ev.format} />
                <span>
                  {ev.title} · {rec.status}
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </div>
  )
}
