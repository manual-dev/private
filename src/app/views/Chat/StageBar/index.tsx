import { Icon } from '#ui'
import { MEMBERS } from '../data.ts'
import type { ChatConversation, ChatMessage } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
interface StageBarProps {
  activeConv: ChatConversation
  pinnedMsgs: ChatMessage[]
}

export function StageBar({ activeConv, pinnedMsgs }: StageBarProps) {
  return (
    <>
      <header class={css.stageBar}>
        <div class={css.sbLeft}>
          <button
            type='button'
            class={`${parentCss.iconBtn} ${parentCss.mobileRoomsBtn}`}
            data-action='open-nav'
            aria-label='Open conversations'
          >
            <Icon name='list-bullets' size={17} />
          </button>

          <button
            type='button'
            class={`${parentCss.iconBtn} ${parentCss.zenDesktop}`}
            id='ch-zen-btn'
            aria-pressed='false'
            title='Focus stream (F)'
            aria-label='Toggle focus mode'
          >
            <Icon name='sidebar-simple' size={16} />
          </button>

          <div class={css.stageHeading}>
            <div class={css.shTitleRow}>
              <span class={css.shSigil} id='ch-stage-sigil'>
                #
              </span>
              <h1 id='ch-stage-title'>{activeConv.name}</h1>
            </div>
            <p class={css.shTopic} id='ch-stage-topic'>
              {activeConv.topic}
            </p>
          </div>
        </div>

        <div class={css.sbRight}>
          <button
            type='button'
            class={parentCss.ghostBtn}
            id='ch-huddle-btn'
            aria-pressed='false'
            title='Start or join desk huddle'
          >
            <Icon name='headphones' size={14} />
            <span>Huddle</span>
          </button>

          <button
            type='button'
            class={parentCss.iconBtn}
            id='ch-search-toggle-btn'
            aria-pressed='false'
            title='Search in conversation'
            aria-label='Search in conversation'
          >
            <Icon name='magnifying-glass' size={15} />
          </button>

          <button
            type='button'
            class={parentCss.iconBtn}
            id='ch-density-btn'
            aria-pressed='false'
            title='Toggle compact density'
            aria-label='Toggle compact density'
          >
            <Icon name='sliders' size={15} />
          </button>

          <button
            type='button'
            class={`${parentCss.iconBtn}`}
            id='ch-panel-toggle-btn'
            aria-pressed='true'
            title='Toggle details panel'
            aria-label='Toggle details panel'
          >
            <Icon name='sidebar' size={16} />
          </button>
        </div>
      </header>

      <div class={css.huddleBar} id='ch-huddle-bar' hidden>
        <div class={css.hbLeft}>
          <span class={css.hbDot} aria-hidden='true' />
          <strong id='ch-huddle-label'>
            Desk huddle in #design-systems
          </strong>
          <span class={css.hbTimer} id='ch-huddle-timer'>
            00:00
          </span>
        </div>
        <div class={css.hbRight}>
          <div
            class={`${css.avStack} ${parentCss.sm}`}
            aria-hidden='true'
          >
            <img
              src={MEMBERS.nina.avatar}
              alt=''
              referrerPolicy='no-referrer'
            />
            <img
              src={MEMBERS.claire.avatar}
              alt=''
              referrerPolicy='no-referrer'
            />
            <img
              src={MEMBERS.maya.avatar}
              alt=''
              referrerPolicy='no-referrer'
            />
          </div>
          <button
            type='button'
            class={css.hbBtn}
            id='ch-huddle-mute'
            aria-pressed='false'
          >
            <Icon name='microphone' size={13} />
            <span>Mic on</span>
          </button>
          <button
            type='button'
            class={`${css.hbBtn} ${css.leave}`}
            id='ch-huddle-leave'
          >
            Leave
          </button>
        </div>
      </div>

      <div
        class={css.pinStrip}
        id='ch-pin-strip'
        hidden={pinnedMsgs.length === 0}
      >
        <Icon name='push-pin-simple' size={13} />
        <span id='ch-pin-summary'>
          {pinnedMsgs.length}{' '}
          {pinnedMsgs.length === 1 ? 'decision' : 'decisions'} pinned
          — {pinnedMsgs[0]?.text.slice(0, 74)}…
        </span>
        <button
          type='button'
          class={css.pinOpen}
          data-action='open-decisions'
        >
          Review
        </button>
      </div>

      <div class={css.insearchBar} id='ch-insearch-bar' hidden>
        <Icon name='magnifying-glass' size={14} />
        <input
          id='ch-insearch-input'
          type='search'
          placeholder='Search messages in this conversation…'
          aria-label='Search messages in current conversation'
        />
        <span class={css.insearchCount} id='ch-insearch-count' />
        <button
          type='button'
          class={`${parentCss.iconBtn} ${parentCss.sm}`}
          id='ch-insearch-close'
          aria-label='Close search'
        >
          <Icon name='x' size={14} />
        </button>
      </div>

      <div class={css.catchupBar} id='ch-catchup-bar' hidden>
        <div class={css.cuCopy}>
          <strong id='ch-cu-title'>Catch up</strong>
          <span id='ch-cu-text' />
        </div>
        <button
          type='button'
          class={`${parentCss.ghostBtn} ${parentCss.sm}`}
          id='ch-cu-dismiss'
        >
          Mark read
        </button>
      </div>
    </>
  )
}
