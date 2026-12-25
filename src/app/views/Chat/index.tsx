import * as css from './style.css'
import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import {
  CURRENT_USER_ID,
  EMOJI_CATS,
  INITIAL_CONVERSATIONS,
  MEMBERS,
  PRESENCE_OPTIONS,
  QUICK_EMOJIS,
  serializeInitialData,
  tokenizeMessageText
} from './data.ts'

import type { ChatConversation, ChatMessage } from './data.ts'

export const route = '/chat'

function getPresenceClass(presence: string): string {
  if (presence === 'Active') return 'is-active'
  if (presence === 'Deep focus') return 'is-focus'
  if (presence === 'In a huddle') return 'is-huddle'
  return 'is-away'
}

function renderRichText(text: string) {
  const tokens = tokenizeMessageText(text)
  return tokens.map((tok, idx) => {
    if (tok.type === 'code') {
      return <code key={`c-${idx}`}>{tok.value}</code>
    }
    if (tok.type === 'mention') {
      return (
        <button
          key={`m-${idx}`}
          type='button'
          class={css.inlineRef}
          data-mention-handle={tok.value}
        >
          {tok.value}
        </button>
      )
    }
    if (tok.type === 'channel') {
      return (
        <button
          key={`h-${idx}`}
          type='button'
          class={css.inlineRef}
          data-jump-channel={tok.value.slice(1)}
        >
          {tok.value}
        </button>
      )
    }
    return tok.value
  })
}

function renderMessage(msg: ChatMessage, grouped: boolean) {
  const author = MEMBERS[msg.authorId] ?? MEMBERS.nina
  const isMe = msg.authorId === CURRENT_USER_ID
  const reactions = Object.entries(msg.reactions).filter(([, count]) => count > 0)
  const replyCount = msg.replies.length
  const replyAvatars = msg.replies
    .map((r) => MEMBERS[r.authorId])
    .filter((m, idx, arr) => Boolean(m) && arr.findIndex((x) => x?.id === m?.id) === idx)
    .slice(0, 3)

  return (
    <article
      key={msg.id}
      class={`${css.msg} ${grouped ? css.grouped : ''} ${msg.kind === 'decision' ? css.decision : ''}`.trim()}
      data-msg-id={msg.id}
      data-author-id={msg.authorId}
    >
      <div class={css.msgGutter}>
        {grouped ? (
          <time class={css.groupTime}>{msg.time.replace(' AM', '').replace(' PM', '')}</time>
        ) : (
          <div class={css.avWrap}>
            <img
              src={author.avatar}
              alt={author.name}
              referrerPolicy='no-referrer'
              class={`${css.avatar} ${author.illustrated ? css.illus : ''}`.trim()}
            />
            <span
              class={`${css.dot} ${css.sm} ${css[getPresenceClass(author.presence)] ?? ''}`.trim()}
              aria-hidden='true'
            />
          </div>
        )}
      </div>

      <div class={css.msgBody}>
        {msg.quote && (
          <div class={css.quoteRef}>
            <span class={css.quoteAuthor}>{MEMBERS[msg.quote.authorId]?.name ?? 'Member'}</span>
            <span class={css.quoteSnippet}>{msg.quote.snippet}</span>
          </div>
        )}

        {!grouped && (
          <header class={css.msgHead}>
            <strong class={css.msgAuthor}>{author.name}</strong>
            <span class={css.msgRole}>{author.role}</span>
            <span aria-hidden='true'>·</span>
            <time class={css.msgTime}>{msg.time}</time>
            {msg.edited && <span class={css.msgEdited}>edited</span>}
            {msg.pinned && <span class={css.msgPinFlag}>Pinned</span>}
          </header>
        )}

        {msg.kind === 'decision' && (
          <div class={css.decisionMeta}>
            <Icon
              name='check-circle'
              size={13}
            />
            <span>Decision · {msg.decisionStatus ?? 'Agreed'}</span>
            <button
              type='button'
              class={css.decisionJump}
              data-action='open-decisions'
            >
              View ledger
            </button>
          </div>
        )}

        <p class={css.msgText}>{renderRichText(msg.text)}</p>

        {msg.media && msg.media.length > 0 && (
          <div class={`${css.mediaGrid} ${msg.media.length === 1 ? css.single : ''}`.trim()}>
            {msg.media.map((item) => (
              <button
                key={item.url}
                type='button'
                class={css.mediaTile}
                data-lightbox={item.url}
                data-caption={item.caption}
              >
                <img
                  src={item.url}
                  alt={item.alt}
                  referrerPolicy='no-referrer'
                />
              </button>
            ))}
          </div>
        )}

        {msg.code && (
          <div class={css.codeWrap}>
            <div class={css.codeTop}>
              <span>{msg.code.filename}</span>
              <button
                type='button'
                class={css.copyCode}
                data-copy-code={msg.id}
              >
                Copy
              </button>
            </div>
            <pre>
              <code>{msg.code.code}</code>
            </pre>
          </div>
        )}

        {msg.file && (
          <button
            type='button'
            class={css.fileCard}
            data-copy-file={msg.file.summary}
          >
            <span class={css.fcExt}>{msg.file.ext}</span>
            <div class={css.fcCopy}>
              <strong>{msg.file.name}</strong>
              <span>{msg.file.meta}</span>
            </div>
            <Icon
              name='download'
              size={14}
            />
          </button>
        )}

        {msg.poll && (
          <div
            class={css.pollCard}
            data-poll-id={msg.poll.id}
          >
            <div class={css.pollHead}>
              <strong>{msg.poll.question}</strong>
              <span>
                {msg.poll.options.reduce((sum, opt) => sum + opt.votes, 0)} votes
              </span>
            </div>
            <div class={css.pollOpts}>
              {msg.poll.options.map((opt, idx) => {
                const total = msg.poll!.options.reduce((sum, o) => sum + o.votes, 0)
                const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0
                return (
                  <button
                    key={opt.label}
                    type='button'
                    class={css.pollOpt}
                    data-vote-poll={`${msg.id}|${idx}`}
                    aria-pressed='false'
                  >
                    <span
                      class={css.poFill}
                      style={{ transform: `scaleX(${pct / 100})` }}
                      aria-hidden='true'
                    />
                    <span class={css.poLbl}>{opt.label}</span>
                    <span class={css.poPct}>{pct}%</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {(reactions.length > 0 || msg.bookmarked) && (
          <div class={css.msgRx}>
            {reactions.map(([emoji, count]) => (
              <button
                key={emoji}
                type='button'
                class={css.rxChip}
                data-react-msg={`${msg.id}|${emoji}`}
                aria-pressed='false'
              >
                <span>{emoji}</span>
                <span class={css.rxN}>{count}</span>
              </button>
            ))}
            <button
              type='button'
              class={css.rxAdd}
              data-open-emoji-for={msg.id}
              aria-label='Add reaction'
            >
              +
            </button>
            {msg.bookmarked && (
              <span
                class={css.savedNote}
                title='Saved to your bookmarks'
              >
                Saved
              </span>
            )}
          </div>
        )}

        {replyCount > 0 && (
          <button
            type='button'
            class={css.threadLink}
            data-open-thread={msg.id}
          >
            <span class={css.threadAvs} aria-hidden='true'>
              {replyAvatars.map((m) => (
                <img
                  key={m.id}
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={m.illustrated ? css.illus : undefined}
                />
              ))}
            </span>
            <span class={css.threadCount}>
              {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
            </span>
            <span class={css.threadOpen}>Open thread</span>
          </button>
        )}
      </div>

      <div
        class={css.msgToolbar}
        aria-label='Message actions'
      >
        <button
          type='button'
          data-open-emoji-for={msg.id}
          title='React'
          aria-label='Add reaction'
        >
          <Icon name='smiley' size={14} />
        </button>
        <button
          type='button'
          data-open-thread={msg.id}
          title='Reply in thread'
          aria-label='Reply in thread'
        >
          <Icon name='chat-circle' size={14} />
        </button>
        <button
          type='button'
          data-reply-quote={msg.id}
          title='Quote reply'
          aria-label='Quote reply'
        >
          <Icon name='quotes' size={14} />
        </button>
        <button
          type='button'
          data-toggle-pin={msg.id}
          title={msg.pinned ? 'Unpin' : 'Pin as decision'}
          aria-label={msg.pinned ? 'Unpin message' : 'Pin message as decision'}
          aria-pressed={msg.pinned ? 'true' : 'false'}
        >
          <Icon name='push-pin-simple' size={14} />
        </button>
        <button
          type='button'
          data-toggle-save={msg.id}
          title={msg.bookmarked ? 'Remove bookmark' : 'Save message'}
          aria-label={msg.bookmarked ? 'Remove bookmark' : 'Save message'}
          aria-pressed={msg.bookmarked ? 'true' : 'false'}
        >
          <Icon name='bookmark-simple' size={14} />
        </button>
        {isMe && (
          <button
            type='button'
            data-delete-msg={msg.id}
            title='Delete'
            aria-label='Delete message'
          >
            <Icon name='trash' size={14} />
          </button>
        )}
      </div>
    </article>
  )
}

function renderChannelRow(conv: ChatConversation, isActive: boolean) {
  return (
    <button
      key={conv.id}
      type='button'
      class={`${css.convRow} ${conv.unread > 0 ? css.hasUnread : ''}`.trim()}
      data-conv-id={conv.id}
      data-active={isActive ? 'true' : 'false'}
    >
      <span class={css.convSigil} aria-hidden='true'>#</span>
      <span class={css.convName}>{conv.name}</span>
      {conv.liveHuddleCount ? (
        <span class={css.convHuddle} title={`${conv.liveHuddleCount} in huddle`}>
          <Icon name='headphones' size={12} />
          {conv.liveHuddleCount}
        </span>
      ) : null}
      {conv.unread > 0 ? <span class={css.unreadNum}>{conv.unread}</span> : null}
    </button>
  )
}

function renderDmRow(conv: ChatConversation, isActive: boolean) {
  const m = (conv.memberId ? MEMBERS[conv.memberId] : undefined) ?? MEMBERS.maya
  const lastMsg = conv.messages[conv.messages.length - 1]
  const preview = conv.typingText ? 'typing…' : (lastMsg?.text ?? '')
  return (
    <button
      key={conv.id}
      type='button'
      class={`${css.convRow} ${css.dm} ${conv.unread > 0 ? css.hasUnread : ''}`.trim()}
      data-conv-id={conv.id}
      data-active={isActive ? 'true' : 'false'}
    >
      <span class={css.avWrap}>
        <img
          src={m.avatar}
          alt=''
          referrerPolicy='no-referrer'
          class={`${css.avatar} ${css.xs} ${m.illustrated ? css.illus : ''}`.trim()}
        />
        <span
          class={`${css.dot} ${css.xs} ${css[getPresenceClass(m.presence)] ?? ''}`.trim()}
          aria-hidden='true'
        />
      </span>
      <span class={css.dmMeta}>
        <span class={css.convName}>{m.name}</span>
        <span class={`${css.dmSub} ${conv.typingText ? css.typing : ''}`.trim()}>
          {preview}
        </span>
      </span>
      {conv.unread > 0 ? <span class={css.unreadNum}>{conv.unread}</span> : null}
    </button>
  )
}

export function ChatView() {
  const activeConv = INITIAL_CONVERSATIONS[0]
  const channels = INITIAL_CONVERSATIONS.filter((c) => c.kind === 'channel')
  const dms = INITIAL_CONVERSATIONS.filter((c) => c.kind === 'dm')
  const memberList = Object.values(MEMBERS)
  const me = MEMBERS[CURRENT_USER_ID] ?? MEMBERS.nina
  const activeCount = memberList.filter((m) => m.presence !== 'Away').length
  const totalUnread = INITIAL_CONVERSATIONS.reduce((sum, c) => sum + c.unread, 0)
  const pinnedMsgs = activeConv.messages.filter((m) => m.pinned || m.kind === 'decision')
  const activeThreadMsg = activeConv.messages[0]
  const threadAuthor = MEMBERS[activeThreadMsg.authorId] ?? MEMBERS.maya

  return (
    <Shell>
    <Window>
      <div
        class={css.root}
        id='chat'
        data-zen='false'
        data-panel='open'
        data-huddle='false'
        data-density='balanced'
        onclick={browser.handleClick}
        oninput={browser.handleInput}
        onchange={browser.handleChange}
        onkeydown={browser.handleKeydown}
        onsubmit={browser.handleSubmit}
      >
        <div
          id='chat-payload'
          hidden
          data-json={serializeInitialData()}
        />

        <aside
          class={css.navPane}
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
              <button
                type='button'
                class={`${css.iconBtn} ${css.mobileClose}`}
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
                Unread <span class={css.tabNum} id='ch-unread-total'>{totalUnread}</span>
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
                {channels.map((ch, idx) => renderChannelRow(ch, idx === 0))}
              </div>
            </div>

            <div class={css.navSection} id='ch-dms-section'>
              <div class={css.sectionHead}>
                <span>Direct messages</span>
              </div>
              <div class={css.convList} id='ch-dm-list'>
                {dms.map((dm) => renderDmRow(dm, false))}
              </div>
            </div>

            <p class={css.navEmpty} id='ch-nav-empty' hidden>
              No conversations match this filter.
            </p>
          </div>

          <footer class={css.navFoot}>
            <div class={css.meRow}>
              <span class={css.avWrap}>
                <img
                  src={me.avatar}
                  alt={me.name}
                  referrerPolicy='no-referrer'
                  class={`${css.avatar} ${css.sm}`}
                />
                <span
                  class={`${css.dot} ${css.xs} ${css[getPresenceClass(me.presence)] ?? ''}`.trim()}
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
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
          </footer>
        </aside>

        <section
          class={css.stagePane}
          id='ch-stage-pane'
          aria-label='Conversation stream'
        >
          <header class={css.stageBar}>
            <div class={css.sbLeft}>
              <button
                type='button'
                class={`${css.iconBtn} ${css.mobileRoomsBtn}`}
                data-action='open-nav'
                aria-label='Open conversations'
              >
                <Icon name='list-bullets' size={17} />
              </button>

              <button
                type='button'
                class={`${css.iconBtn} ${css.zenDesktop}`}
                id='ch-zen-btn'
                aria-pressed='false'
                title='Focus stream (F)'
                aria-label='Toggle focus mode'
              >
                <Icon name='sidebar-simple' size={16} />
              </button>

              <div class={css.stageHeading}>
                <div class={css.shTitleRow}>
                  <span class={css.shSigil} id='ch-stage-sigil'>#</span>
                  <h1 id='ch-stage-title'>{activeConv.name}</h1>
                </div>
                <p class={css.shTopic} id='ch-stage-topic'>{activeConv.topic}</p>
              </div>
            </div>

            <div class={css.sbRight}>
              <button
                type='button'
                class={css.ghostBtn}
                id='ch-huddle-btn'
                aria-pressed='false'
                title='Start or join desk huddle'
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
              >
                <Icon name='sliders' size={15} />
              </button>

              <button
                type='button'
                class={`${css.iconBtn}`}
                id='ch-panel-toggle-btn'
                aria-pressed='true'
                title='Toggle details panel'
                aria-label='Toggle details panel'
              >
                <Icon name='sidebar' size={16} />
              </button>
            </div>
          </header>

          <div
            class={css.huddleBar}
            id='ch-huddle-bar'
            hidden
          >
            <div class={css.hbLeft}>
              <span class={css.hbDot} aria-hidden='true' />
              <strong id='ch-huddle-label'>Desk huddle in #design-systems</strong>
              <span class={css.hbTimer} id='ch-huddle-timer'>00:00</span>
            </div>
            <div class={css.hbRight}>
              <div class={`${css.avStack} ${css.sm}`} aria-hidden='true'>
                <img src={MEMBERS.nina.avatar} alt='' referrerPolicy='no-referrer' />
                <img src={MEMBERS.claire.avatar} alt='' referrerPolicy='no-referrer' />
                <img src={MEMBERS.maya.avatar} alt='' referrerPolicy='no-referrer' />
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
              {pinnedMsgs.length} {pinnedMsgs.length === 1 ? 'decision' : 'decisions'} pinned — {pinnedMsgs[0]?.text.slice(0, 74)}…
            </span>
            <button
              type='button'
              class={css.pinOpen}
              data-action='open-decisions'
            >
              Review
            </button>
          </div>

          <div
            class={css.insearchBar}
            id='ch-insearch-bar'
            hidden
          >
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
              class={`${css.iconBtn} ${css.sm}`}
              id='ch-insearch-close'
              aria-label='Close search'
            >
              <Icon name='x' size={14} />
            </button>
          </div>

          <div
            class={css.catchupBar}
            id='ch-catchup-bar'
            hidden
          >
            <div class={css.cuCopy}>
              <strong id='ch-cu-title'>Catch up</strong>
              <span id='ch-cu-text' />
            </div>
            <button
              type='button'
              class={`${css.ghostBtn} ${css.sm}`}
              id='ch-cu-dismiss'
            >
              Mark read
            </button>
          </div>

          <div
            class={css.streamScroll}
            id='ch-stream-scroll'
          >
            <div
              class={css.stream}
              id='ch-stream'
            >
              <div class={css.intro} id='ch-intro'>
                <span class={css.introSigil} id='ch-intro-sigil'>#</span>
                <div class={css.introCopy}>
                  <h2 id='ch-intro-title'>{activeConv.name}</h2>
                  <p id='ch-intro-desc'>{activeConv.topic}</p>
                </div>
              </div>

              <div class={css.dateRule} id='ch-date-rule'>
                <span>{activeConv.dateLabel}</span>
              </div>

              <div class={css.messages} id='ch-messages'>
                {activeConv.messages.map((msg, idx) => {
                  const prev = idx > 0 ? activeConv.messages[idx - 1] : undefined
                  const grouped = Boolean(
                    prev && !msg.quote && !msg.kind && !prev.kind && prev.authorId === msg.authorId
                  )
                  return renderMessage(msg, grouped)
                })}
              </div>
            </div>
          </div>

          <div class={css.composerDock}>
            <div
              class={css.typingLine}
              id='ch-typing-line'
            >
              <span class={css.typingDots} aria-hidden='true'>
                <i />
                <i />
                <i />
              </span>
              <span id='ch-typing-text'>{activeConv.typingText ?? ''}</span>
            </div>

            <div
              class={css.slashPop}
              id='ch-slash-pop'
              hidden
            />

            <div
              class={css.draftBar}
              id='ch-draft-bar'
              hidden
            >
              <span id='ch-draft-label' />
              <button
                type='button'
                id='ch-draft-cancel'
                aria-label='Cancel draft mode'
              >
                <Icon name='x' size={13} />
              </button>
            </div>

            <div class={css.composerBox}>
              <textarea
                id='ch-composer-input'
                rows={1}
                placeholder={`Message #${activeConv.name}…`}
                aria-label='Message input'
              />
              <div class={css.compFoot}>
                <div class={css.compTools}>
                  <button
                    type='button'
                    class={css.toolBtn}
                    id='ch-tool-photo'
                    title='Share sample frame'
                    aria-label='Attach sample photo'
                  >
                    <Icon name='image' size={15} />
                  </button>
                  <button
                    type='button'
                    class={css.toolBtn}
                    id='ch-tool-code'
                    title='Insert inline code'
                    aria-label='Insert inline code'
                  >
                    <Icon name='code' size={15} />
                  </button>
                  <button
                    type='button'
                    class={css.toolBtn}
                    id='ch-tool-decision'
                    aria-pressed='false'
                    title='Mark message as a decision (/decision)'
                    aria-label='Mark message as decision'
                  >
                    <Icon name='check-circle' size={15} />
                  </button>
                  <button
                    type='button'
                    class={css.toolBtn}
                    id='ch-tool-poll'
                    title='Create a poll (/poll)'
                    aria-label='Create a poll'
                  >
                    <Icon name='funnel' size={15} />
                  </button>
                  <button
                    type='button'
                    class={css.toolBtn}
                    id='ch-tool-emoji'
                    title='Insert emoji'
                    aria-label='Insert emoji'
                  >
                    <Icon name='smiley' size={15} />
                  </button>
                </div>

                <div class={css.compRight}>
                  <span class={css.compHint}>Enter to send · / commands</span>
                  <button
                    type='button'
                    class={css.sendBtn}
                    id='ch-send-btn'
                    aria-label='Send message'
                  >
                    <span>Send</span>
                    <Icon name='arrow-up' size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside
          class={css.ctxPane}
          id='ch-ctx-pane'
          aria-label='Thread, decisions, files, and people'
        >
          <header class={css.ctxHead}>
            <div class={css.ctxTabs} role='tablist'>
              <button
                type='button'
                class={css.ctab}
                role='tab'
                data-ctx-tab='thread'
                data-active='true'
                aria-selected='true'
              >
                Thread
              </button>
              <button
                type='button'
                class={css.ctab}
                role='tab'
                data-ctx-tab='decisions'
                data-active='false'
                aria-selected='false'
              >
                Decisions <span class={css.tabNum} id='ch-decisions-count'>{pinnedMsgs.length}</span>
              </button>
              <button
                type='button'
                class={css.ctab}
                role='tab'
                data-ctx-tab='files'
                data-active='false'
                aria-selected='false'
              >
                Files
              </button>
              <button
                type='button'
                class={css.ctab}
                role='tab'
                data-ctx-tab='people'
                data-active='false'
                aria-selected='false'
              >
                People
              </button>
            </div>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              id='ch-close-ctx-btn'
              aria-label='Close inspector panel'
            >
              <Icon name='x' size={14} />
            </button>
          </header>

          <div class={css.ctxView} id='ch-ctx-thread'>
            <div class={css.ctxScroll} id='ch-thread-scroll'>
              <div class={css.threadRoot} id='ch-thread-root'>
                <div class={css.trHead}>
                  <img
                    src={threadAuthor.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={`${css.avatar} ${css.xs} ${threadAuthor.illustrated ? css.illus : ''}`.trim()}
                  />
                  <div>
                    <strong>{threadAuthor.name}</strong>
                    <time>{activeThreadMsg.time}</time>
                  </div>
                </div>
                <p>{activeThreadMsg.text}</p>
              </div>

              <div class={css.repliesRule}>
                <span id='ch-thread-reply-label'>
                  {activeThreadMsg.replies.length} replies
                </span>
              </div>

              <div class={css.threadReplies} id='ch-thread-replies'>
                {activeThreadMsg.replies.map((rep) => {
                  const rm = MEMBERS[rep.authorId] ?? MEMBERS.nina
                  return (
                    <div key={rep.id} class={css.tReply}>
                      <img
                        src={rm.avatar}
                        alt=''
                        referrerPolicy='no-referrer'
                        class={`${css.avatar} ${css.xs} ${rm.illustrated ? css.illus : ''}`.trim()}
                      />
                      <div class={css.trBody}>
                        <div class={css.trMeta}>
                          <strong>{rm.name}</strong>
                          <time>{rep.time}</time>
                        </div>
                        <p>{rep.text}</p>
                        {rep.photo && (
                          <button
                            type='button'
                            class={css.miniPhoto}
                            data-lightbox={rep.photo.url}
                            data-caption={rep.photo.caption}
                          >
                            <img
                              src={rep.photo.url}
                              alt={rep.photo.alt}
                              referrerPolicy='no-referrer'
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div class={css.threadComposer}>
              <textarea
                id='ch-thread-input'
                rows={1}
                placeholder='Reply in thread…'
                aria-label='Reply in thread'
              />
              <div class={css.tcFoot}>
                <span>Enter to reply</span>
                <button
                  type='button'
                  class={`${css.primaryBtn} ${css.sm}`}
                  id='ch-thread-send-btn'
                >
                  Reply
                </button>
              </div>
            </div>
          </div>

          <div class={css.ctxView} id='ch-ctx-decisions' hidden>
            <div class={css.ctxScroll} id='ch-decisions-list' />
          </div>

          <div class={css.ctxView} id='ch-ctx-files' hidden>
            <div class={css.ctxScroll} id='ch-files-list' />
          </div>

          <div class={css.ctxView} id='ch-ctx-people' hidden>
            <div class={css.ctxScroll} id='ch-people-list' />
          </div>
        </aside>

        <div
          class={css.drawerScrim}
          id='ch-drawer-scrim'
          hidden
        />

        <div
          class={css.emojiPop}
          id='ch-emoji-pop'
          hidden
        >
          <div class={css.epQuick}>
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type='button'
                data-pick-emoji={em}
              >
                {em}
              </button>
            ))}
          </div>
          {Object.entries(EMOJI_CATS).map(([cat, list]) => (
            <div key={cat} class={css.epCat}>
              <span>{cat}</span>
              <div class={css.epGrid}>
                {list.map((em) => (
                  <button
                    key={em}
                    type='button'
                    data-pick-emoji={em}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          class={css.modalScrim}
          id='ch-new-channel-modal'
          hidden
        >
          <div class={css.modal} role='dialog' aria-modal='true' aria-labelledby='ch-nc-title'>
            <header class={css.modalHead}>
              <h3 id='ch-nc-title'>Create channel</h3>
              <button
                type='button'
                class={`${css.iconBtn} ${css.sm}`}
                data-close-modal='ch-new-channel-modal'
                aria-label='Close dialog'
              >
                <Icon name='x' size={14} />
              </button>
            </header>
            <form id='ch-nc-form' class={css.modalForm}>
              <label>
                <span>Channel name</span>
                <input
                  id='ch-nc-name'
                  type='text'
                  placeholder='e.g. launch-notes'
                  required
                />
              </label>
              <label>
                <span>Topic</span>
                <input
                  id='ch-nc-topic'
                  type='text'
                  placeholder='What is this channel for?'
                />
              </label>
              <div class={css.modalActions}>
                <button
                  type='button'
                  class={css.ghostBtn}
                  data-close-modal='ch-new-channel-modal'
                >
                  Cancel
                </button>
                <button type='submit' class={css.primaryBtn}>
                  Create channel
                </button>
              </div>
            </form>
          </div>
        </div>

        <div
          class={css.modalScrim}
          id='ch-poll-modal'
          hidden
        >
          <div class={css.modal} role='dialog' aria-modal='true' aria-labelledby='ch-pm-title'>
            <header class={css.modalHead}>
              <h3 id='ch-pm-title'>New team poll</h3>
              <button
                type='button'
                class={`${css.iconBtn} ${css.sm}`}
                data-close-modal='ch-poll-modal'
                aria-label='Close dialog'
              >
                <Icon name='x' size={14} />
              </button>
            </header>
            <form id='ch-poll-form' class={css.modalForm}>
              <label>
                <span>Question</span>
                <input
                  id='ch-pm-q'
                  type='text'
                  placeholder='What should we decide?'
                  required
                />
              </label>
              <label>
                <span>Options (comma separated)</span>
                <input
                  id='ch-pm-opts'
                  type='text'
                  placeholder='Option A, Option B, Option C'
                  required
                />
              </label>
              <div class={css.modalActions}>
                <button
                  type='button'
                  class={css.ghostBtn}
                  data-close-modal='ch-poll-modal'
                >
                  Cancel
                </button>
                <button type='submit' class={css.primaryBtn}>
                  Post poll
                </button>
              </div>
            </form>
          </div>
        </div>

        <div
          class={css.lightbox}
          id='ch-lightbox'
          hidden
        >
          <button
            type='button'
            class={css.lbClose}
            id='ch-lb-close'
            aria-label='Close image preview'
          >
            <Icon name='x' size={18} />
          </button>
          <figure class={css.lbFigure}>
            <img
              id='ch-lb-img'
              alt=''
              referrerPolicy='no-referrer'
              hidden
            />
            <figcaption id='ch-lb-cap' />
          </figure>
        </div>

        <div
          class={css.toast}
          id='ch-toast'
          role='status'
          aria-live='polite'
          hidden
        />
      </div>
    </Window>
    </Shell>
  )
}

export default ChatView
