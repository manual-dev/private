import { Icon } from '#ui'
import type { HangoutRoom } from '../data.ts'
import * as css from '../style.css'

export function StageBar({
  initialRoom
}: {
  initialRoom: HangoutRoom
}) {
  return (
    <header class={css.stageBar}>
      <div class={css.sbLeft}>
        <button
          type='button'
          class={`${css.iconBtn} ${css.mobileRoomsBtn}`}
          data-action='open-rooms'
          aria-label='Open hangout rooms'
        >
          <Icon name='list-bullets' size={17} />
        </button>

        <button
          type='button'
          class={`${css.iconBtn} ${css.zenDesktop}`}
          id='hg-zen-btn'
          aria-pressed='false'
          title='Focus stage (F)'
          aria-label='Toggle focus mode'
        >
          <Icon name='sidebar-simple' size={16} />
        </button>

        <div class={css.stageHeading}>
          <div class={css.shEyebrow}>
            <span
              class={`${css.shStatus} ${css.live}`}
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
      </div>

      <div class={css.sbRight}>
        <div
          class={css.layoutTabs}
          id='hg-layout-tabs'
          role='tablist'
          aria-label='Stage layout'
        >
          <span
            class={css.tabGlider}
            id='hg-layout-glider'
            aria-hidden='true'
          />
          <button
            type='button'
            class={css.ltBtn}
            role='tab'
            data-set-layout='side'
            data-active='true'
          >
            Side
          </button>
          <button
            type='button'
            class={css.ltBtn}
            role='tab'
            data-set-layout='below'
          >
            Below
          </button>
          <button
            type='button'
            class={css.ltBtn}
            role='tab'
            data-set-layout='cinema'
          >
            Cinema
          </button>
        </div>

        <button
          type='button'
          class={`${css.ghostBtn} ${css.adminCta}`}
          id='hg-open-yt-modal-btn'
          title='Change stream link'
        >
          <Icon name='link' size={14} />
          <span>Set stream</span>
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='hg-lights-btn'
          aria-pressed='false'
          title='Dim lights (L)'
          aria-label='Dim room lights'
        >
          <Icon name='moon-stars' size={16} />
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='hg-prefs-trigger'
          aria-expanded='false'
          aria-controls='hg-prefs-popover'
          title='Room preferences and privacy'
          aria-label='Preferences and privacy'
        >
          <Icon name='sliders-horizontal' size={16} />
        </button>

        <button
          type='button'
          class={`${css.iconBtn} ${css.mobileChatBtn}`}
          data-action='open-chat'
          aria-label='Open lounge chat'
        >
          <Icon name='chat-circle' size={17} />
        </button>
      </div>
    </header>
  )
}
