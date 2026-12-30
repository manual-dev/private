import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface StageBarQuery {
  filter: 'all' | 'unread' | 'mentions' | 'saved'
  panel: 'thread' | 'decisions' | 'files' | 'people'
  thread: string
  q: string
  msgq: string
  density: 'balanced' | 'compact'
}

function buildHref(
  convId: string,
  query: StageBarQuery,
  overrides: Partial<StageBarQuery> = {}
): string {
  const next: StageBarQuery = { ...query, ...overrides }
  const sp = new URLSearchParams()

  if (next.filter && next.filter !== 'all') {
    sp.set('filter', next.filter)
  }
  if (next.panel && next.panel !== 'thread') {
    sp.set('panel', next.panel)
  }
  if (next.thread && next.panel === 'thread') {
    sp.set('thread', next.thread)
  }
  if (next.q) {
    sp.set('q', next.q)
  }
  if (next.msgq) {
    sp.set('msgq', next.msgq)
  }
  if (next.density === 'compact') {
    sp.set('density', 'compact')
  }

  const base = `/chat/${encodeURIComponent(convId)}`
  const qs = sp.toString()
  return qs ? `${base}?${qs}` : base
}

export async function StageBarHeader({
  convId,
  query
}: {
  convId: string
  query: StageBarQuery
}) {
  const activeConv = await api.getStageBarConv(convId)
  if (!activeConv) {
    return null
  }

  const inHuddle = activeConv.liveHuddleCount > 0
  const nextDensity =
    query.density === 'compact' ? 'balanced' : 'compact'

  const actions = (
    <>
      <button
        action={api.toggleConvHuddle}
        data={{ convId: activeConv.id }}
        class={css.actionGhost}
        id='ch-huddle-btn'
        aria-pressed={inHuddle ? 'true' : 'false'}
        title={
          inHuddle ? 'Leave desk huddle' : 'Start or join desk huddle'
        }
      >
        <Icon
          name='headphones'
          size={14}
        />
        <span>
          {inHuddle
            ? `Huddle (${activeConv.liveHuddleCount})`
            : 'Huddle'}
        </span>
      </button>

      <button
        type='button'
        class={css.actionIcon}
        id='ch-search-toggle-btn'
        aria-pressed={query.msgq ? 'true' : 'false'}
        title='Search in conversation'
        aria-label='Search in conversation'
        onclick={browser.toggleSearchBar}
      >
        <Icon
          name='magnifying-glass'
          size={15}
        />
      </button>

      <a
        href={buildHref(activeConv.id, query, {
          density: nextDensity
        })}
        class={css.actionIcon}
        id='ch-density-btn'
        aria-pressed={query.density === 'compact' ? 'true' : 'false'}
        title='Toggle compact density'
        aria-label='Toggle compact density'
      >
        <Icon
          name='sliders'
          size={15}
        />
      </a>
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

export async function StageBarStrips({
  convId,
  query
}: {
  convId: string
  query: StageBarQuery
}) {
  const { activeConv, pinnedTexts, messageTexts, huddleAvatars } =
    await api.getStageBarStripsData(convId)
  if (!activeConv) {
    return null
  }

  const inHuddle = activeConv.liveHuddleCount > 0
  const needle = query.msgq.toLowerCase()
  const matchCount = needle
    ? messageTexts.filter((t) => t.toLowerCase().includes(needle))
        .length
    : 0
  const searchAction = `/chat/${encodeURIComponent(convId)}`

  return (
    <>
      <div
        class={css.huddleBar}
        id='ch-huddle-bar'
        hidden={!inHuddle}
      >
        <div class={css.hbLeft}>
          <span
            class={css.hbDot}
            aria-hidden='true'
          />
          <strong id='ch-huddle-label'>
            Desk huddle in {activeConv.kind === 'dm' ? '@' : '#'}
            {activeConv.name}
          </strong>
          <span class={css.hbTimer}>
            {activeConv.liveHuddleCount} active
          </span>
        </div>
        <div class={css.hbRight}>
          <div
            class={css.avStack}
            aria-hidden='true'
          >
            {huddleAvatars.map((src) => (
              <img
                src={src}
                alt=''
                referrerPolicy='no-referrer'
              />
            ))}
          </div>
          <button
            type='button'
            class={css.hbBtn}
            id='ch-huddle-mute'
            aria-pressed='false'
            onclick={browser.toggleMute}
          >
            <Icon
              name='microphone'
              size={13}
            />
            <span>Mic on</span>
          </button>
          <button
            action={api.toggleConvHuddle}
            data={{ convId: activeConv.id }}
            class={css.hbBtn}
            data-variant='leave'
            id='ch-huddle-leave'
          >
            Leave
          </button>
        </div>
      </div>

      <div
        class={css.pinStrip}
        id='ch-pin-strip'
        hidden={pinnedTexts.length === 0}
      >
        <Icon
          name='push-pin-simple'
          size={13}
        />
        <span id='ch-pin-summary'>
          {pinnedTexts.length}{' '}
          {pinnedTexts.length === 1 ? 'decision' : 'decisions'} pinned
          — {pinnedTexts[0]?.slice(0, 74)}…
        </span>
        <a
          href={buildHref(convId, query, { panel: 'decisions' })}
          class={css.pinOpen}
          data-action='open-decisions'
        >
          Review
        </a>
      </div>

      <form
        method='get'
        action={searchAction}
        class={css.insearchBar}
        id='ch-insearch-bar'
        hidden={!query.msgq}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        {query.filter !== 'all' ? (
          <input
            type='hidden'
            name='filter'
            value={query.filter}
          />
        ) : null}
        {query.panel !== 'thread' ? (
          <input
            type='hidden'
            name='panel'
            value={query.panel}
          />
        ) : null}
        {query.thread ? (
          <input
            type='hidden'
            name='thread'
            value={query.thread}
          />
        ) : null}
        {query.q ? (
          <input
            type='hidden'
            name='q'
            value={query.q}
          />
        ) : null}
        {query.density === 'compact' ? (
          <input
            type='hidden'
            name='density'
            value='compact'
          />
        ) : null}
        <input
          id='ch-insearch-input'
          name='msgq'
          type='search'
          value={query.msgq}
          placeholder='Search messages in this conversation…'
          aria-label='Search messages in current conversation'
        />
        <span
          class={css.insearchCount}
          id='ch-insearch-count'
        >
          {query.msgq
            ? `${matchCount} match${matchCount === 1 ? '' : 'es'}`
            : ''}
        </span>
        <a
          href={buildHref(convId, query, { msgq: '' })}
          class={css.actionIcon}
          data-size='sm'
          id='ch-insearch-close'
          aria-label='Close search'
        >
          <Icon
            name='x'
            size={14}
          />
        </a>
      </form>

      <div
        class={css.catchupBar}
        id='ch-catchup-bar'
        hidden={!activeConv.catchupSummary}
      >
        <div class={css.cuCopy}>
          <strong id='ch-cu-title'>Catch up</strong>
          <span id='ch-cu-text'>
            {activeConv.catchupSummary ?? ''}
          </span>
        </div>
        <button
          action={api.markConvRead}
          data={{ convId: activeConv.id }}
          class={css.actionGhost}
          data-size='sm'
          id='ch-cu-dismiss'
        >
          Mark read
        </button>
      </div>
    </>
  )
}
