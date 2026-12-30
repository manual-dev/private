import { getCurrentUser } from '../../../lib/auth.ts'
import { UserAvatarButton } from '../../UserCard/index.tsx'
import { Avatar, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { StreamMember, StreamMessage } from './api.ts'

const INLINE_TOKEN_RE = /(`[^`]+`|@[a-z0-9_]+|#[a-z0-9-]+)/gi

export interface MessageStreamQuery {
  filter: 'all' | 'unread' | 'mentions' | 'saved'
  panel: 'thread' | 'decisions' | 'files' | 'people'
  thread: string
  q: string
  msgq: string
  density: 'balanced' | 'compact'
}

function getPresenceClass(presence: string): string {
  if (presence === 'Active') {
    return 'active'
  }
  if (presence === 'Deep focus') {
    return 'focus'
  }
  if (presence === 'In a huddle') {
    return 'huddle'
  }
  return 'away'
}

function buildHref(
  convId: string,
  query: MessageStreamQuery,
  overrides: Partial<MessageStreamQuery> = {}
): string {
  const next: MessageStreamQuery = { ...query, ...overrides }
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

function renderRichText(
  text: string,
  convId: string,
  query: MessageStreamQuery
) {
  const tokens: Array<{
    type: 'text' | 'code' | 'mention' | 'channel'
    value: string
  }> = []
  let lastIndex = 0
  INLINE_TOKEN_RE.lastIndex = 0
  let match = INLINE_TOKEN_RE.exec(text)

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'text',
        value: text.slice(lastIndex, match.index)
      })
    }
    const raw = match[0]
    if (raw.startsWith('`') && raw.endsWith('`') && raw.length > 2) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) })
    } else if (raw.startsWith('@')) {
      tokens.push({ type: 'mention', value: raw })
    } else if (raw.startsWith('#')) {
      tokens.push({ type: 'channel', value: raw })
    } else {
      tokens.push({ type: 'text', value: raw })
    }
    lastIndex = match.index + raw.length
    match = INLINE_TOKEN_RE.exec(text)
  }
  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) })
  }

  return tokens.map((tok, idx) => {
    if (tok.type === 'code') {
      return <code key={`c-${idx}`}>{tok.value}</code>
    }
    if (tok.type === 'mention') {
      return (
        <a
          key={`m-${idx}`}
          href={buildHref(convId, query, { panel: 'people' })}
          class={css.inlineRef}
          data-mention-handle={tok.value}
        >
          {tok.value}
        </a>
      )
    }
    if (tok.type === 'channel') {
      const slug = tok.value.slice(1).toLowerCase()
      return (
        <a
          key={`h-${idx}`}
          href={`/chat/${encodeURIComponent(slug)}`}
          class={css.inlineRef}
          data-jump-channel={slug}
        >
          {tok.value}
        </a>
      )
    }
    return tok.value
  })
}

function MessageItem({
  msg,
  members,
  grouped,
  convId,
  query,
  currentUserId
}: {
  msg: StreamMessage
  members: Record<string, StreamMember>
  grouped: boolean
  convId: string
  query: MessageStreamQuery
  currentUserId: string | null
}) {
  const author = members[msg.authorId] ?? Object.values(members)[0]
  const isMe = Boolean(currentUserId && msg.authorId === currentUserId)
  const reactions = Object.entries(msg.reactions).filter(
    ([, count]) => count > 0
  )
  const replyCount = msg.replies.length
  const replyAvatars = msg.replies
    .map((r) => members[r.authorId])
    .filter(
      (m, idx, arr): m is StreamMember =>
        Boolean(m) && arr.findIndex((x) => x?.id === m?.id) === idx
    )
    .slice(0, 3)

  return (
    <article
      key={msg.id}
      class={css.msg}
      data-grouped={grouped ? 'true' : 'false'}
      data-kind={msg.kind ?? 'text'}
      data-msg-id={msg.id}
      data-author-id={msg.authorId}
    >
      <div class={css.msgGutter}>
        {grouped ? (
          <time class={css.groupTime}>
            {msg.time.replace(' AM', '').replace(' PM', '')}
          </time>
        ) : (
          <div class={css.avWrap}>
            <UserAvatarButton
              user={author}
              size={34}
              class={css.memberPortrait}
            />
            <span
              class={css.dot}
              data-size='sm'
              data-presence={getPresenceClass(author.presence)}
              aria-hidden='true'
            />
          </div>
        )}
      </div>

      <div class={css.msgBody}>
        {msg.quote && (
          <div class={css.quoteRef}>
            <span class={css.quoteAuthor}>
              {members[msg.quote.authorId]?.name ?? 'Member'}
            </span>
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
            <a
              href={buildHref(convId, query, { panel: 'decisions' })}
              class={css.decisionJump}
              data-action='open-decisions'
            >
              View ledger
            </a>
          </div>
        )}

        <p class={css.msgText}>
          {renderRichText(msg.text, convId, query)}
        </p>

        {msg.media && msg.media.length > 0 && (
          <div
            class={css.mediaGrid}
            data-layout={msg.media.length === 1 ? 'single' : 'grid'}
          >
            {msg.media.map((item) => (
              <button
                key={item.url}
                type='button'
                class={css.mediaTile}
                data-lightbox={item.url}
                data-src={item.url}
                data-caption={item.caption}
                onclick={browser.openLightbox}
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
                onclick={browser.copyCode}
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
            onclick={browser.copyFileSummary}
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
                {msg.poll.options.reduce(
                  (sum, opt) => sum + opt.votes,
                  0
                )}{' '}
                votes
              </span>
            </div>
            <div class={css.pollOpts}>
              {msg.poll.options.map((opt, idx) => {
                const total = msg.poll!.options.reduce(
                  (sum, o) => sum + o.votes,
                  0
                )
                const pct =
                  total > 0
                    ? Math.round((opt.votes / total) * 100)
                    : 0
                return (
                  <button
                    key={opt.label}
                    action={api.votePoll}
                    data={{ pollId: msg.poll!.id, idx }}
                    class={css.pollOpt}
                    data-vote-poll={`${msg.id}|${idx}`}
                    data-option-id={String(idx)}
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
                action={api.toggleReaction}
                data={{ messageId: msg.id, emoji }}
                class={css.rxChip}
                data-react-msg={`${msg.id}|${emoji}`}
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
              onclick={browser.openEmojiPicker}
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
          <a
            href={buildHref(convId, query, {
              panel: 'thread',
              thread: msg.id
            })}
            class={css.threadLink}
            data-open-thread={msg.id}
          >
            <span
              class={css.threadAvs}
              aria-hidden='true'
            >
              {replyAvatars.map((m) => (
                <Avatar
                  key={m.id}
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  data-illus={m.illustrated ? 'true' : 'false'}
                />
              ))}
            </span>
            <span class={css.threadCount}>
              {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
            </span>
            <span class={css.threadOpen}>Open thread</span>
          </a>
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
          onclick={browser.openEmojiPicker}
        >
          <Icon
            name='smiley'
            size={14}
          />
        </button>
        <a
          href={buildHref(convId, query, {
            panel: 'thread',
            thread: msg.id
          })}
          data-open-thread={msg.id}
          title='Reply in thread'
          aria-label='Reply in thread'
        >
          <Icon
            name='chat-circle'
            size={14}
          />
        </a>
        <button
          type='button'
          data-reply-quote={msg.id}
          title='Quote reply'
          aria-label='Quote reply'
          onclick={browser.quoteMessage}
        >
          <Icon
            name='quotes'
            size={14}
          />
        </button>
        <button
          action={api.togglePin}
          data={{ messageId: msg.id }}
          title={msg.pinned ? 'Unpin' : 'Pin as decision'}
          aria-label={
            msg.pinned ? 'Unpin message' : 'Pin message as decision'
          }
          aria-pressed={msg.pinned ? 'true' : 'false'}
        >
          <Icon
            name='push-pin-simple'
            size={14}
          />
        </button>
        <button
          action={api.toggleSave}
          data={{ messageId: msg.id }}
          title={msg.bookmarked ? 'Remove bookmark' : 'Save message'}
          aria-label={
            msg.bookmarked ? 'Remove bookmark' : 'Save message'
          }
          aria-pressed={msg.bookmarked ? 'true' : 'false'}
        >
          <Icon
            name='bookmark-simple'
            size={14}
          />
        </button>
        {isMe && (
          <button
            action={api.deleteMessage}
            data={{ messageId: msg.id }}
            title='Delete'
            aria-label='Delete message'
          >
            <Icon
              name='trash'
              size={14}
            />
          </button>
        )}
      </div>
    </article>
  )
}

export async function MessageStream({
  convId,
  query
}: {
  convId: string
  query: MessageStreamQuery
}) {
  const user = await getCurrentUser()
  const { activeConv, messages, members } =
    await api.getMessageStreamData(convId)

  if (!activeConv) {
    return null
  }

  const needle = query.msgq.toLowerCase()
  const visibleMessages = needle
    ? messages.filter((m) => m.text.toLowerCase().includes(needle))
    : messages

  return (
    <div
      class={css.streamScroll}
      id={`ch-stream-scroll-${activeConv.id}`}
      data-stream-scroll=''
    >
      <div
        class={css.stream}
        id='ch-stream'
      >
        <div
          class={css.intro}
          id='ch-intro'
        >
          <span
            class={css.introSigil}
            id='ch-intro-sigil'
          >
            {activeConv.kind === 'dm' ? '@' : '#'}
          </span>
          <div class={css.introCopy}>
            <h2 id='ch-intro-title'>{activeConv.name}</h2>
            <p id='ch-intro-desc'>{activeConv.topic}</p>
          </div>
        </div>

        <div
          class={css.dateRule}
          id='ch-date-rule'
        >
          <span>{activeConv.dateLabel}</span>
        </div>

        <div
          class={css.messages}
          id='ch-messages'
        >
          {visibleMessages.map((msg, idx) => {
            const prev =
              idx > 0 ? visibleMessages[idx - 1] : undefined
            const grouped = Boolean(
              prev &&
              !msg.quote &&
              !msg.kind &&
              !prev.kind &&
              prev.authorId === msg.authorId
            )
            return (
              <MessageItem
                msg={msg}
                members={members}
                grouped={grouped}
                convId={activeConv.id}
                query={query}
                currentUserId={user?.id ?? null}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
