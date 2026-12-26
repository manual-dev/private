import { Icon } from '#ui'
import { MEMBERS, PRESENCE_OPTIONS } from '../data.ts'
import type { ChatConversation, ChatMember } from '../data.ts'
import { getPresenceClass } from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
interface RowProps {
  conv: ChatConversation
  isActive: boolean
}

function ChannelRow({ conv, isActive }: RowProps) {
  return (
    <button
      key={conv.id}
      type='button'
      class={`${css.convRow} ${conv.unread > 0 ? css.hasUnread : ''}`.trim()}
      data-conv-id={conv.id}
      data-active={isActive ? 'true' : 'false'}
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
    </button>
  )
}

function DmRow({ conv, isActive }: RowProps) {
  const m =
    (conv.memberId ? MEMBERS[conv.memberId] : undefined) ??
    MEMBERS.maya
  const lastMsg = conv.messages[conv.messages.length - 1]
  const preview = conv.typingText
    ? 'typing…'
    : (lastMsg?.text ?? '')
  return (
    <button
      key={conv.id}
      type='button'
      class={`${css.convRow} ${css.dm} ${conv.unread > 0 ? css.hasUnread : ''}`.trim()}
      data-conv-id={conv.id}
      data-active={isActive ? 'true' : 'false'}
    >
      <span class={parentCss.avWrap}>
        <img
          src={m.avatar}
          alt=''
          referrerPolicy='no-referrer'
          class={`${parentCss.avatar} ${parentCss.xs} ${m.illustrated ? parentCss.illus : ''}`.trim()}
        />
        <span
          class={`${parentCss.dot} ${parentCss.xs} ${parentCss[getPresenceClass(m.presence)] ?? ''}`.trim()}
          aria-hidden='true'
        />
      </span>
      <span class={css.dmMeta}>
        <span class={css.convName}>{m.name}</span>
        <span
          class={`${css.dmSub} ${conv.typingText ? css.typing : ''}`.trim()}
        >
          {preview}
        </span>
      </span>
      {conv.unread > 0 ? (
        <span class={css.unreadNum}>{conv.unread}</span>
      ) : null}
    </button>
  )
}

interface NavPaneProps {
  channels: ChatConversation[]
  dms: ChatConversation[]
  me: ChatMember
  activeCount: number
  totalUnread: number
}

export function NavPane({
  channels,
  dms,
  me,
  activeCount,
  totalUnread
}: NavPaneProps) {
  return (
    <aside
      class={parentCss.navPane}
      id='ch-nav-pane'
      aria-label='Conversations'
    >
      <header class={css.paneHead}>
        <div class={css.phTitle}>
          <h2>Chat</h2>
          <span class={css.count} id='ch-online-count'>
            {activeCount} active
          </span>
        </div>
        <div class={css.phActions}>
          <button
            type='button'
            class={parentCss.iconBtn}
            data-action='mark-all-read'
            title='Mark all read'
            aria-label='Mark all conversations read'
          >
            <Icon name='check' size={15} />
          </button>
          <button
            type='button'
            class={parentCss.iconBtn}
            data-action='new-channel'
            title='New channel'
            aria-label='Create channel'
          >
            <Icon name='note-pencil' size={15} />
          </button>
          <button
            type='button'
            class={`${parentCss.iconBtn} ${parentCss.mobileClose}`}
            data-action='close-nav'
            aria-label='Close conversations drawer'
          >
            <Icon name='x' size={15} />
          </button>
        </div>
      </header>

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

        <div
          class={css.filterTabs}
          role='tablist'
          aria-label='Filter inbox'
        >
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
            <span class={parentCss.tabNum} id='ch-unread-total'>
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

      <div class={parentCss.navScroll} id='ch-nav-scroll'>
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
            {channels.map((ch, idx) => (
              <ChannelRow
                conv={ch}
                isActive={idx === 0}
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
              <DmRow conv={dm} isActive={false} />
            ))}
          </div>
        </div>

        <p class={css.navEmpty} id='ch-nav-empty' hidden>
          No conversations match this filter.
        </p>
      </div>

      <footer class={css.navFoot}>
        <div class={css.meRow}>
          <span class={parentCss.avWrap}>
            <img
              src={me.avatar}
              alt={me.name}
              referrerPolicy='no-referrer'
              class={`${parentCss.avatar} ${parentCss.sm}`}
            />
            <span
              class={`${parentCss.dot} ${parentCss.xs} ${parentCss[getPresenceClass(me.presence)] ?? ''}`.trim()}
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
              {PRESENCE_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </footer>
    </aside>
  )
}
