import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import { buildHangoutsHref } from '../href.ts'
import { openYtModal } from '../Overlays/browser.ts'
import * as browser from './browser.ts'
import * as css from './style.css'
import type { HangoutsLayoutMode, HangoutsQueryState } from '../href.ts'
import type { HangoutRoom } from '../types.ts'

const LAYOUT_OPTIONS: Array<{ id: HangoutsLayoutMode; label: string }> = [
  { id: 'side', label: 'Side' },
  { id: 'below', label: 'Below' },
  { id: 'cinema', label: 'Cinema' }
]

export function StageBar({
  initialRoom,
  query
}: {
  initialRoom: HangoutRoom
  query: HangoutsQueryState
}) {
  const actions = (
    <>
      <nav
        class={css.layoutTabs}
        id='hg-layout-tabs'
        aria-label='Stage layout'
      >
        {LAYOUT_OPTIONS.map((opt) => {
          const active = query.layout === opt.id
          return (
            <a
              key={opt.id}
              href={buildHangoutsHref(initialRoom.id, query, { layout: opt.id })}
              class={css.ltBtn}
              data-set-layout={opt.id}
              data-active={active ? 'true' : undefined}
              aria-current={active ? 'page' : undefined}
            >
              {opt.label}
            </a>
          )
        })}
      </nav>

      <button
        type='button'
        class={css.ghostBtn}
        data-admin-cta='true'
        id='hg-open-yt-modal-btn'
        title='Change stream link'
        onclick={openYtModal}
      >
        <Icon name='link' size={14} />
        <span>Set stream</span>
      </button>

      <a
        href={buildHangoutsHref(initialRoom.id, query, {
          lights: query.lights === 'dim' ? 'on' : 'dim'
        })}
        class={css.iconBtn}
        id='hg-lights-btn'
        aria-pressed={query.lights === 'dim' ? 'true' : 'false'}
        title='Dim lights (L)'
        aria-label='Dim room lights'
      >
        <Icon name='moon-stars' size={16} />
      </a>

      <button
        type='button'
        class={css.iconBtn}
        id='hg-prefs-trigger'
        aria-expanded='false'
        aria-controls='hg-prefs-popover'
        title='Room preferences and privacy'
        aria-label='Preferences and privacy'
        onclick={browser.togglePrefsPopover}
      >
        <Icon name='sliders-horizontal' size={16} />
      </button>
    </>
  )

  return (
    <WindowHeader actions={actions}>
      <div class={css.stageHeading}>
        <div class={css.shEyebrow}>
          <span
            class={css.shStatus}
            id='hg-stage-status-text'
            data-kind='live'
          >
            Live
          </span>
          <span aria-hidden='true'>·</span>
          <span id='hg-stage-vibe'>
            {initialRoom.status === 'live' &&
            initialRoom.vibe === 'Live'
              ? 'Stream'
              : initialRoom.vibe}
          </span>
          <span aria-hidden='true'>·</span>
          <span id='hg-stage-started'>
            {initialRoom.startedLabel}
          </span>
        </div>
        <h1 class={css.shTitle} id='hg-stage-room-title'>
          {initialRoom.name}
        </h1>
      </div>
    </WindowHeader>
  )
}
