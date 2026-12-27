import { Icon } from '#ui'
import { WindowSidebar } from '../../Window/index.tsx'
import * as chatData from '../data.ts'
import type { ChatConversation, ChatMember } from '../data.ts'
import { getPresenceClass } from '../shared.tsx'
import * as css from './style.css'

interface RowProps {
  conv: ChatConversation
  isActive: boolean
}

function ChannelRow({ conv, isActive }: RowProps) {
  return (
    <a
      key={conv.id}
      href={`/chat/${encodeURIComponent(conv.id)}`}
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

function DmRow({ conv, isActive }: RowProps) {
  const m =
    (conv.memberId ? chatData.MEMBERS[conv.memberId] : undefined) ??
    chatData.MEMBERS.maya
  const lastMsg = conv.messages[conv.messages.length - 1]
  const preview = conv.typingText
    ? 'typing…'
    : (lastMsg?.text ?? '')
  return (
    <a
      key={conv.id}
      href={`/chat/${encodeURIComponent(conv.id)}`}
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

interface NavPaneProps {
  channels: ChatConversation[]
  dms: ChatConversation[]
  me: ChatMember
  activeCount: number
  totalUnread: number
  activeConvId: string
}

export function NavPane({
  channels,
  dms,
  me,
  activeCount,
  totalUnread,
  activeConvId
}: NavPaneProps) {
  const headActions = (
    <>
      <button
        type='button'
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
      >
        <Icon name='note-pencil' size={15} />
      </button>
    </>
  )

  const controls = (
    <div class={css.navControls}>
      <div class={css.search}>
          <Icon name='magnifying-glass' size={14} />
          <input
            id='ch-nav-search'
            type='search'
            placeholder='Filter channels & people…'
            aria-label='Filter conversations'
          />
        </div>

      <div class={css.filterTabs} role='tablist' aria-label='Filter inbox'>
          <button
            type='button'
            class={css.ftab}
            role='tab'
            data-nav-filter='all'
            data-active='true'
            aria-selected='true'
          >
            All
          </button>
          <button
            type='button'
            class={css.ftab}
            role='tab'
            data-nav-filter='unread'
            data-active='false'
            aria-selected='false'
          >
            Unread{' '}
            <span class={css.tabNum} id='ch-unread-total'>
              {totalUnread}
            </span>
          </button>
          <button
            type='button'
            class={css.ftab}
            role='tab'
            data-nav-filter='mentions'
            data-active='false'
            aria-selected='false'
          >
            Mentions
          </button>
          <button
            type='button'
            class={css.ftab}
            role='tab'
            data-nav-filter='saved'
            data-active='false'
            aria-selected='false'
          >
            Saved
          </button>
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
        <select
          id='ch-my-presence'
          aria-label='Your chat status'
          defaultValue={me.presence}
        >
          {chatData.PRESENCE_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
    </div>
    </div>
  )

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
        <div class={css.navSection} id='ch-channels-section'>
          <div class={css.sectionHead}>
            <span>Channels</span>
            <button
              type='button'
              class={css.secAdd}
              data-action='new-channel'
              aria-label='Add channel'
            >
              <Icon name='plus' size={13} />
            </button>
          </div>
          <div class={css.convList} id='ch-channel-list'>
            {channels.map((ch) => (
              <ChannelRow
                conv={ch}
                isActive={ch.id === activeConvId}
              />
            ))}
          </div>
        </div>

        <div class={css.navSection} id='ch-dms-section'>
          <div class={css.sectionHead}>
            <span>Direct messages</span>
          </div>
          <div class={css.convList} id='ch-dm-list'>
            {dms.map((dm) => (
              <DmRow
                conv={dm}
                isActive={dm.id === activeConvId}
              />
            ))}
          </div>
        </div>

        <p class={css.navEmpty} id='ch-nav-empty' hidden>
          No conversations match this filter.
        </p>
      </div>
    </WindowSidebar>
  )
}
