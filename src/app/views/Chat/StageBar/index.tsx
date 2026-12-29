import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import {
  getChatConvMessages,
  getChatConvMeta,
  getChatMembersMap,
  resolveChatConvId
} from '../api.ts'
import { buildChatHref, parseChatQuery } from '../query.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function StageBarHeader() {
  const convId = await resolveChatConvId()
  const activeConv = await getChatConvMeta(convId)
  if (!activeConv) {
    return null
  }

  const actions = (
    <>
      <button
        type='button'
        class={css.ghostBtn}
        id='ch-huddle-btn'
        aria-pressed='false'
        title='Start or join desk huddle'
        onclick={browser.toggleHuddle}
      >
        <Icon name='headphones' size={14} />
        <span>Huddle</span>
      </button>

      <button
        type='button'
        class={css.iconBtn}
        id='ch-search-toggle-btn'
        aria-pressed='false'
        title='Search in conversation'
        aria-label='Search in conversation'
        onclick={browser.toggleSearchBar}
      >
        <Icon name='magnifying-glass' size={15} />
      </button>

      <button
        type='button'
        class={css.iconBtn}
        id='ch-density-btn'
        aria-pressed='false'
        title='Toggle compact density'
        aria-label='Toggle compact density'
        onclick={browser.toggleDensity}
      >
        <Icon name='sliders' size={15} />
      </button>
    </>
  )

  return (
    <WindowHeader actions={actions}>
      <div class={css.stageHeading}>
        <div class={css.shTitleRow}>
          <span id='ch-stage-sigil'>
            {activeConv.kind === 'dm' ? '@' : '#'}
          </span>
          <h1 id='ch-stage-title'>{activeConv.name}</h1>
        </div>
        <p id='ch-stage-topic'>{activeConv.topic}</p>
      </div>
    </WindowHeader>
  )
}

export async function StageBarStrips() {
  const query = parseChatQuery()
  const convId = await resolveChatConvId()
  const [messages, members] = await Promise.all([
    getChatConvMessages(convId),
    getChatMembersMap()
  ])
  const pinnedMsgs = messages.filter((m) => m.pinned || m.kind === 'decision')
  const avatars = ['nina', 'claire', 'maya']
    .map((id) => members[id]?.avatar)
    .filter((v): v is string => Boolean(v))

  return (
    <>
      <div class={css.huddleBar} id='ch-huddle-bar' hidden>
        <div class={css.hbLeft}>
          <span class={css.hbDot} aria-hidden='true' />
          <strong id='ch-huddle-label'>Desk huddle</strong>
          <span class={css.hbTimer} id='ch-huddle-timer'>
            00:00
          </span>
        </div>
        <div class={css.hbRight}>
          <div class={css.avStack} aria-hidden='true'>
            {avatars.map((src) => (
              <img src={src} alt='' referrerPolicy='no-referrer' />
            ))}
          </div>
          <button
            type='button'
            class={css.hbBtn}
            id='ch-huddle-mute'
            aria-pressed='false'
            onclick={browser.toggleMute}
          >
            <Icon name='microphone' size={13} />
            <span>Mic on</span>
          </button>
          <button
            type='button'
            class={css.hbBtn}
            data-variant='leave'
            id='ch-huddle-leave'
            onclick={browser.leaveHuddle}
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
        <a
          href={buildChatHref(convId, query, { panel: 'decisions' })}
          class={css.pinOpen}
          data-action='open-decisions'
        >
          Review
        </a>
      </div>

      <div class={css.insearchBar} id='ch-insearch-bar' hidden>
        <Icon name='magnifying-glass' size={14} />
        <input
          id='ch-insearch-input'
          type='search'
          placeholder='Search messages in this conversation…'
          aria-label='Search messages in current conversation'
          oninput={browser.filterMessages}
        />
        <span class={css.insearchCount} id='ch-insearch-count' />
        <button
          type='button'
          class={css.iconBtn}
          data-size='sm'
          id='ch-insearch-close'
          aria-label='Close search'
          onclick={browser.closeSearchBar}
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
          class={css.ghostBtn}
          data-size='sm'
          id='ch-cu-dismiss'
          onclick={browser.dismissCatchup}
        >
          Mark read
        </button>
      </div>
    </>
  )
}
