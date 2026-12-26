import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as asideBrowser from './browser.ts'
import {
  FORMAT_META,
  MEMBERS,
  formatCountdown,
  formatDuration,
  formatShortDate,
  formatTimeOnly,
  seatsRemaining
} from '../data.ts'
import type { TempoEvent } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function AsideHead({ goingCount }: { goingCount: number }) {
  return (
    <div class={css.asideHead}>
      <div
        class={css.asideTabs}
        role='tablist'
        aria-label='Inspector'
      >
        <button
          type='button'
          role='tab'
          class={`${css.asideTab} ${parentCss.active}`}
          data-aside-tab='event'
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
          aria-selected='false'
          onclick={asideBrowser.selectAsideTab}
        >
          <span>Going</span>
          <span class={css.tabCount} id='ev-going-badge'>
            {goingCount}
          </span>
        </button>
      </div>
      <button
        type='button'
        class={`${parentCss.iconBtn} ${parentCss.sm} ${parentCss.mobileOnly}`}
        aria-label='Close inspector'
        onclick={windowBrowser.closeWindowDrawers}
      >
        <Icon name='x' size={14} />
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
  const featuredHost = MEMBERS[featured.hostId]
  const featuredCountdown = formatCountdown(featured, nowMs)
  const featuredStart = new Date(featured.start)
  const featuredLeft = seatsRemaining(featured)

  return (
    <div class={css.asideBody}>
      <div
        id='ev-panel-event'
        class={css.asidePanel}
        onclick={browser.handleClick}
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
          <div class={parentCss.detEyebrow}>
            <span
              class={`${parentCss.fmtDot} ${parentCss[featured.format] ?? ''}`}
            />
            <span>{FORMAT_META[featured.format].label}</span>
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
              {formatShortDate(featuredStart, 'UTC')} ·{' '}
              {formatTimeOnly(featuredStart, 'UTC', '24')} UTC (
              {formatDuration(featured.durationMin)})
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
        onclick={browser.handleClick}
        hidden
      />
    </div>
  )
}
