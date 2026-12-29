import { Form, Icon } from '#ui'
import { WindowSidebar } from '../../Window/index.tsx'
import { resolveChatConvId } from '../api.ts'
import { buildChatHref, parseChatQuery, type ChatQueryState } from '../href.ts'
import { openNewChannel } from '../Overlays/browser.ts'
import { getPresenceClass } from '../shared.tsx'
import { getChatNavPaneData, markAllRead, updatePresence } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { ChatConversation, ChatMember, PresenceState } from '../types.ts'

const PRESENCE_OPTIONS: PresenceState[] = [
  'Active',
  'Deep focus',
  'In a huddle',
  'Away'
]

function ChannelRow({
  conv,
  isActive,
  query
}: {
  conv: ChatConversation
  isActive: boolean
  query: ChatQueryState
}) {
  const href = buildChatHref(conv.id, query, { thread: '' })
  return (
    <a
      key={conv.id}
      href={href}
      class={css.convRow}
      data-unread={conv.unread > 0 ? 'true' : 'false'}
      data-conv-id={conv.id}
      data-active={isActive ? 'true' : 'false'}
      aria-current={isActive ? 'page' : undefined}
    >
      <span class={css.convSigil} aria-hidden='true'>
        #
      </span>
      <span class={css.convName}>{conv.name}</span>
      {conv.liveHuddleCount ? (
        <span
          class={css.convHuddle}
          title={`${conv.liveHuddleCount} in huddle`}
        >
          <Icon name='headphones' size={12} />
          {conv.liveHuddleCount}
        </span>
      ) : null}
      {conv.unread > 0 ? (
        <span class={css.unreadNum}>{conv.unread}</span>
      ) : null}
    </a>
  )
}

function DmRow({
  conv,
  members,
  isActive,
  query
}: {
  conv: ChatConversation
  members: Record<string, ChatMember>
  isActive: boolean
  query: ChatQueryState
}) {
  const m =
    (conv.memberId ? members[conv.memberId] : undefined) ??
    Object.values(members)[0]
  const lastMsg = conv.messages[conv.messages.length - 1]
  const preview = conv.typingText ? 'typing…' : (lastMsg?.text ?? '')
  const href = buildChatHref(conv.id, query, { thread: '' })
  return (
    <a
      key={conv.id}
      href={href}
      class={css.convRow}
      data-kind='dm'
      data-unread={conv.unread > 0 ? 'true' : 'false'}
      data-conv-id={conv.id}
      data-active={isActive ? 'true' : 'false'}
      aria-current={isActive ? 'page' : undefined}
    >
      <span class={css.avWrap}>
        <img
          src={m.avatar}
          alt=''
          referrerPolicy='no-referrer'
          class={css.avatar}
          data-size='xs'
          data-illus={m.illustrated ? 'true' : 'false'}
        />
        <span
          class={css.dot}
          data-size='xs'
          data-presence={getPresenceClass(m.presence)}
          aria-hidden='true'
        />
      </span>
      <span class={css.dmMeta}>
        <span class={css.convName}>{m.name}</span>
        <span
          class={css.dmSub}
          data-typing={conv.typingText ? 'true' : 'false'}
        >
          {preview}
        </span>
      </span>
      {conv.unread > 0 ? (
        <span class={css.unreadNum}>{conv.unread}</span>
      ) : null}
    </a>
  )
}

export async function NavPane() {
  const query = parseChatQuery()
  const [activeConvId, { channels, dms, members, me, activeCount, totalUnread }] =
    await Promise.all([resolveChatConvId(), getChatNavPaneData(query)])

  const headActions = (
    <>
      <button
        action={markAllRead}
        class={css.iconBtn}
        data-action='mark-all-read'
        title='Mark all read'
        aria-label='Mark all conversations read'
      >
        <Icon name='check' size={15} />
      </button>
      <button
        type='button'
        class={css.iconBtn}
        data-action='new-channel'
        title='New channel'
        aria-label='Create channel'
        onclick={openNewChannel}
      >
        <Icon name='note-pencil' size={15} />
      </button>
    </>
  )

  const formAction = `/chat/${encodeURIComponent(activeConvId)}`

  const controls = (
    <div class={css.navControls}>
      <form class={css.search} method='get' action={formAction}>
        <Icon name='magnifying-glass' size={14} />
        {query.filter !== 'all' ? (
          <input type='hidden' name='filter' value={query.filter} />
        ) : null}
        {query.panel !== 'thread' ? (
          <input type='hidden' name='panel' value={query.panel} />
        ) : null}
        <input
          id='ch-nav-search'
          name='q'
          type='search'
          value={query.q}
          placeholder='Filter channels & people…'
          aria-label='Filter conversations'
        />
      </form>

      <div
        class={css.filterTabs}
        role='tablist'
        aria-label='Filter inbox'
      >
        <a
          href={buildChatHref(activeConvId, query, { filter: 'all' })}
          class={css.ftab}
          role='tab'
          data-nav-filter='all'
          data-active={query.filter === 'all' ? 'true' : 'false'}
          aria-selected={query.filter === 'all' ? 'true' : 'false'}
        >
          All
        </a>
        <a
          href={buildChatHref(activeConvId, query, { filter: 'unread' })}
          class={css.ftab}
          role='tab'
          data-nav-filter='unread'
          data-active={query.filter === 'unread' ? 'true' : 'false'}
          aria-selected={query.filter === 'unread' ? 'true' : 'false'}
        >
          Unread{' '}
          <span class={css.tabNum} id='ch-unread-total'>
            {totalUnread}
          </span>
        </a>
        <a
          href={buildChatHref(activeConvId, query, { filter: 'mentions' })}
          class={css.ftab}
          role='tab'
          data-nav-filter='mentions'
          data-active={query.filter === 'mentions' ? 'true' : 'false'}
          aria-selected={query.filter === 'mentions' ? 'true' : 'false'}
        >
          Mentions
        </a>
        <a
          href={buildChatHref(activeConvId, query, { filter: 'saved' })}
          class={css.ftab}
          role='tab'
          data-nav-filter='saved'
          data-active={query.filter === 'saved' ? 'true' : 'false'}
          aria-selected={query.filter === 'saved' ? 'true' : 'false'}
        >
          Saved
        </a>
      </div>
    </div>
  )

  const footer = (
    <div class={css.navFoot}>
      <div class={css.meRow}>
        <span class={css.avWrap}>
          <img
            src={me.avatar}
            alt={me.name}
            referrerPolicy='no-referrer'
            class={css.avatar}
            data-size='sm'
          />
          <span
            class={css.dot}
            data-size='xs'
            data-presence={getPresenceClass(me.presence)}
            id='ch-me-dot'
            aria-hidden='true'
          />
        </span>
        <div class={css.meCopy}>
          <strong>{me.name}</strong>
          <Form action={updatePresence} style='display:contents'>
            <select
              id='ch-my-presence'
              name='presence'
              aria-label='Your chat status'
              onchange={browser.submitPresenceForm}
            >
              {PRESENCE_OPTIONS.map((p) => (
                <option key={p} value={p} selected={me.presence === p}>
                  {p}
                </option>
              ))}
            </select>
          </Form>
        </div>
      </div>
    </div>
  )

  const hasAny = channels.length + dms.length > 0

  return (
    <WindowSidebar
      label='Conversations'
      title='Chat'
      count={`${activeCount} active`}
      countId='ch-online-count'
      headActions={headActions}
      controls={controls}
      footer={footer}
      flush
    >
      <div class={css.navScroll} id='ch-nav-scroll'>
        <div
          class={css.navSection}
          id='ch-channels-section'
          hidden={channels.length === 0}
        >
          <div class={css.sectionHead}>
            <span>Channels</span>
            <button
              type='button'
              class={css.secAdd}
              data-action='new-channel'
              aria-label='Add channel'
              onclick={openNewChannel}
            >
              <Icon name='plus' size={13} />
            </button>
          </div>
          <div class={css.convList} id='ch-channel-list'>
            {channels.map((ch) => (
              <ChannelRow
                conv={ch}
                isActive={ch.id === activeConvId}
                query={query}
              />
            ))}
          </div>
        </div>

        <div
          class={css.navSection}
          id='ch-dms-section'
          hidden={dms.length === 0}
        >
          <div class={css.sectionHead}>
            <span>Direct messages</span>
          </div>
          <div class={css.convList} id='ch-dm-list'>
            {dms.map((dm) => (
              <DmRow
                conv={dm}
                members={members}
                isActive={dm.id === activeConvId}
                query={query}
              />
            ))}
          </div>
        </div>

        <p class={css.navEmpty} id='ch-nav-empty' hidden={hasAny}>
          No conversations match this filter.
        </p>
      </div>
    </WindowSidebar>
  )
}
