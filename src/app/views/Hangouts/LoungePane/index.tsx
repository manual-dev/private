import { Avatar, Form, Icon } from '#ui'
import { getCurrentUser } from '../../../lib/auth.ts'
import { WindowContext } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { LoungeMember } from './api.ts'

const TIMESTAMP_RE = /(\b\d{1,2}:\d{2}\b)/g

export interface LoungeQuery {
  vibe: string
  q: string
  layout: 'side' | 'below' | 'cinema'
  tab: 'overview' | 'queue' | 'polls' | 'moments'
  panel: 'chat' | 'people' | 'queue'
  lights: 'on' | 'dim'
  admin: boolean
  compact: boolean
}

export interface LoungeMessage {
  id: string
  authorId?: string
  time?: string
  text: string
  spoiler?: boolean
  replyTo?: string | null
  reactions?: Record<string, number>
  system?: boolean
}

export interface LoungeRoom {
  id: string
  hostId: string
  pinned: string
  quietCount: number
  viewers: string[]
  queue: Array<{
    id: string
    title: string
    by: string
    duration: string
    thumb: string
    votes: number
  }>
  polls: Array<{
    id: string
    question: string
    options: Array<{ label: string; votes: number }>
  }>
  messages: LoungeMessage[]
}

function buildHref(
  roomId: string,
  query: LoungeQuery,
  overrides: Partial<LoungeQuery> = {}
): string {
  const params = new URLSearchParams()
  const vibe = overrides.vibe ?? query.vibe
  const q = overrides.q ?? query.q
  const layout = overrides.layout ?? query.layout
  const tab = overrides.tab ?? query.tab
  const panel = overrides.panel ?? query.panel
  const lights = overrides.lights ?? query.lights
  const admin = overrides.admin ?? query.admin
  const compact = overrides.compact ?? query.compact

  if (vibe && vibe !== 'all') {
    params.set('vibe', vibe)
  }
  if (q) {
    params.set('q', q)
  }
  if (layout && layout !== 'side') {
    params.set('layout', layout)
  }
  if (tab && tab !== 'overview') {
    params.set('tab', tab)
  }
  if (panel && panel !== 'chat') {
    params.set('panel', panel)
  }
  if (lights === 'dim') {
    params.set('lights', 'dim')
  }
  if (admin) {
    params.set('admin', 'true')
  }
  if (compact) {
    params.set('compact', 'true')
  }

  const qs = params.toString()
  const base = `/hangouts/${encodeURIComponent(roomId)}`
  return qs ? `${base}?${qs}` : base
}

function renderChatText(text: string) {
  const parts = text.split(TIMESTAMP_RE)
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <button
          key={`${part}-${idx}`}
          type='button'
          class={css.tsLink}
          data-jump-ts={part}
          title={`Jump timeline to ${part}`}
          onclick={browser.jumpToTimestamp}
        >
          {part}
        </button>
      )
    }
    return part
  })
}

function InitialMessages({
  room,
  members,
  currentUserId
}: {
  room: LoungeRoom
  members: Record<string, LoungeMember>
  currentUserId: string | null
}) {
  const items = room.messages
  const fallback =
    (currentUserId ? members[currentUserId] : undefined) ??
    Object.values(members)[0]!

  return (
    <>
      {items.map((msg, idx) => {
        if (msg.system) {
          return (
            <div
              key={msg.id}
              class={css.msg}
              data-variant='system'
            >
              {msg.text}
            </div>
          )
        }

        const prev = idx > 0 ? items[idx - 1] : undefined
        const grouped =
          Boolean(prev) &&
          !prev?.system &&
          !msg.replyTo &&
          prev?.authorId === msg.authorId

        const author =
          (msg.authorId ? members[msg.authorId] : undefined) ??
          fallback
        const isHost = msg.authorId === room.hostId
        const replyTarget = msg.replyTo
          ? items.find(
              (m) =>
                m.id === msg.replyTo || m.authorId === msg.replyTo
            )
          : undefined
        const replyAuthor = replyTarget?.authorId
          ? (members[replyTarget.authorId]?.name ?? 'Member')
          : ''
        const reactions = Object.entries(msg.reactions ?? {}).filter(
          ([, count]) => count > 0
        )

        return (
          <article
            key={msg.id}
            class={css.msg}
            data-grouped={grouped ? 'true' : 'false'}
            data-msg-id={msg.id}
          >
            <div class={css.msgGutter}>
              {grouped ? (
                <time class={css.msgTimeHover}>{msg.time}</time>
              ) : (
                <button
                  type='button'
                  class={css.avBtn}
                  data-open-member={author.id}
                  aria-label={`View ${author.name}'s card`}
                >
                  <Avatar
                    src={author.avatar}
                    alt={author.name}
                    referrerPolicy='no-referrer'
                    class={css.memberPortrait}
                    data-size='sm'
                    data-illus={author.illus ? 'true' : 'false'}
                  />
                </button>
              )}
            </div>
            <div class={css.msgBody}>
              {!grouped && (
                <div class={css.msgHead}>
                  <button
                    type='button'
                    class={css.msgAuthor}
                    data-open-member={author.id}
                  >
                    {author.name}
                  </button>
                  {isHost && <span class={css.msgRole}>Host</span>}
                  <span aria-hidden='true'>·</span>
                  <time class={css.msgTime}>{msg.time}</time>
                </div>
              )}

              {replyTarget && (
                <div class={css.msgQuote}>
                  <span>{replyAuthor}</span>
                  <span class={css.msgQuoteText}>
                    {replyTarget.text.slice(0, 56)}
                  </span>
                </div>
              )}

              {msg.spoiler ? (
                <button
                  type='button'
                  class={css.msgText}
                  data-spoiler='true'
                  data-reveal-spoiler={msg.id}
                  aria-label='Reveal spoiler message'
                  onclick={browser.revealSpoiler}
                >
                  {msg.text}
                </button>
              ) : (
                <p class={css.msgText}>{renderChatText(msg.text)}</p>
              )}

              {reactions.length > 0 && (
                <div class={css.msgRx}>
                  {reactions.map(([emoji, count]) => (
                    <button
                      key={emoji}
                      action={api.reactHangoutMessage}
                      data={{ messageId: msg.id, emoji }}
                      class={css.rxChip}
                    >
                      <span>{emoji}</span>
                      <span class={css.rxN}>{count}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div class={css.msgTools}>
              <button
                action={api.reactHangoutMessage}
                data={{ messageId: msg.id, emoji: '❤️' }}
                title='Heart'
                aria-label='React with heart'
              >
                ❤️
              </button>
              <button
                action={api.reactHangoutMessage}
                data={{ messageId: msg.id, emoji: '👏' }}
                title='Clap'
                aria-label='React with clap'
              >
                👏
              </button>
              <button
                type='button'
                data-reply-msg={msg.id}
                title='Reply'
                aria-label={`Reply to ${author.name}`}
                onclick={browser.replyToMessage}
              >
                <Icon
                  name='chat-circle'
                  size={13}
                />
              </button>
            </div>
          </article>
        )
      })}
    </>
  )
}

interface LoungePaneProps {
  initialRoom: LoungeRoom
  totalViewers: number
  query: LoungeQuery
}

export async function LoungePane({
  initialRoom,
  totalViewers,
  query
}: LoungePaneProps) {
  const user = await getCurrentUser()
  const members = await api.getLoungeMembersMap()
  const initialPoll = initialRoom.polls[0]
  const pollTotal = initialPoll
    ? initialPoll.options.reduce((sum, o) => sum + o.votes, 0)
    : 0
  const me = user ? members[user.id] : undefined
  const viewerMembers = initialRoom.viewers
    .map((id) => members[id])
    .filter((m): m is LoungeMember => Boolean(m))
  const sortedQueue = initialRoom.queue

  const tabs = (
    <nav
      class={css.chatTabs}
      aria-label='Lounge panels'
    >
      <a
        href={buildHref(initialRoom.id, query, { panel: 'chat' })}
        class={css.ctab}
        data-chat-tab='chat'
        data-active={query.panel === 'chat' ? 'true' : undefined}
        aria-current={query.panel === 'chat' ? 'page' : undefined}
      >
        Lounge
      </a>
      <a
        href={buildHref(initialRoom.id, query, { panel: 'people' })}
        class={css.ctab}
        data-chat-tab='people'
        data-active={query.panel === 'people' ? 'true' : undefined}
        aria-current={query.panel === 'people' ? 'page' : undefined}
      >
        People
        <span
          class={css.tabCount}
          id='hg-people-count-badge'
        >
          {totalViewers}
        </span>
      </a>
      <a
        href={buildHref(initialRoom.id, query, { panel: 'queue' })}
        class={css.ctab}
        data-chat-tab='queue'
        data-active={query.panel === 'queue' ? 'true' : undefined}
        aria-current={query.panel === 'queue' ? 'page' : undefined}
      >
        Queue
      </a>
    </nav>
  )

  return (
    <WindowContext
      label='Lounge chat and participants'
      head={tabs}
      flush
    >
      <div
        class={css.chatView}
        id='hg-chat-panel-chat'
        hidden={query.panel !== 'chat'}
      >
        <div
          class={css.pinnedBar}
          id='hg-pinned-msg-bar'
          hidden={!initialRoom.pinned}
        >
          <div class={css.pbCopy}>
            <span class={css.pbKicker}>Host note</span>
            <p>{initialRoom.pinned}</p>
          </div>
          <button
            action={api.dismissHangoutPin}
            data={{ roomId: initialRoom.id }}
            class={css.actionIcon}
            data-size='sm'
            data-dismiss-pin='true'
            aria-label='Dismiss host note'
          >
            <Icon
              name='x'
              size={13}
            />
          </button>
        </div>

        <div
          class={css.miniPoll}
          id='hg-mini-poll-slot'
        >
          {initialPoll && (
            <div class={css.pollCard}>
              <div class={css.pcHead}>
                <strong>{initialPoll.question}</strong>
                <span>{pollTotal} votes</span>
              </div>
              {initialPoll.options.map((opt, idx) => {
                const ratio =
                  pollTotal > 0 ? opt.votes / pollTotal : 0
                const pctLabel = Math.round(ratio * 100)
                return (
                  <button
                    key={opt.label}
                    action={api.voteHangoutPoll}
                    data={{ pollId: initialPoll.id, optionIdx: idx }}
                    class={css.pollOpt}
                  >
                    <span
                      class={css.poFill}
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                    <span class={css.poLbl}>{opt.label}</span>
                    <span class={css.poPct}>{pctLabel}%</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div
          class={css.messages}
          id='hg-chat-messages'
          role='log'
          aria-live='polite'
        >
          <InitialMessages
            room={initialRoom}
            members={members}
            currentUserId={user?.id ?? null}
          />
        </div>

        <div
          class={css.modeNotice}
          id='hg-chat-mode-notice'
          hidden
        />

        <div
          class={css.replyPreview}
          id='hg-reply-preview'
          hidden
        >
          <span id='hg-reply-preview-text' />
          <button
            type='button'
            id='hg-cancel-reply-btn'
            aria-label='Cancel reply'
            onclick={browser.cancelReply}
          >
            ×
          </button>
        </div>

        <Form
          action={api.postHangoutMessage}
          class={css.composer}
          id='hg-chat-form'
        >
          <input
            type='hidden'
            name='roomId'
            value={initialRoom.id}
          />
          <input
            type='hidden'
            name='spoiler'
            id='hg-chat-spoiler'
            value='false'
          />
          <input
            type='hidden'
            name='replyTo'
            id='hg-chat-reply-to'
            value=''
          />
          <div class={css.composerBox}>
            <button
              type='button'
              class={css.ctBtn}
              id='hg-emoji-picker-btn'
              aria-expanded='false'
              aria-controls='hg-emoji-popover'
              title='Insert emoji'
              aria-label='Emoji picker'
              onclick={browser.openEmojiPicker}
            >
              <Icon
                name='smiley'
                size={16}
              />
            </button>
            <button
              type='button'
              class={css.ctBtn}
              id='hg-spoiler-toggle-btn'
              aria-pressed='false'
              title='Mark as spoiler'
              aria-label='Toggle spoiler blur'
              onclick={browser.toggleSpoiler}
            >
              <Icon
                name='eye-slash'
                size={15}
              />
            </button>
            <input
              id='hg-chat-input'
              name='text'
              type='text'
              placeholder='Write a note or timestamp (08:12)…'
              aria-label='Lounge chat message'
              autocomplete='off'
              required
            />
            <button
              type='submit'
              class={css.sendBtn}
              id='hg-chat-send-btn'
              aria-label='Send message'
            >
              <Icon
                name='paper-plane-right'
                size={14}
                weight='fill'
              />
            </button>
          </div>
          <div class={css.composerHint}>
            <span id='hg-slow-cooldown-label'>
              Enter to send · type mm:ss to link timeline
            </span>
            <span
              id='hg-spoiler-active-hint'
              hidden
            >
              Spoiler on
            </span>
          </div>
        </Form>
      </div>

      <div
        class={css.chatView}
        id='hg-chat-panel-people'
        hidden={query.panel !== 'people'}
      >
        <div class={css.peopleScroll}>
          <div class={css.visRow}>
            <label class={css.toggleRow}>
              <span>Show my presence in this room</span>
              <input
                type='checkbox'
                id='hg-room-vis-toggle'
                checked
              />
            </label>
            <p>
              No follower counts or history trails — quiet presence
              only.
            </p>
          </div>
          <div
            class={css.peopleList}
            id='hg-people-list'
          >
            {me ? (
              <button
                type='button'
                class={css.personRow}
                data-open-member={me.id}
              >
                <Avatar
                  src={me.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={css.memberPortrait}
                  data-size='sm'
                />
                <div>
                  <strong>{me.name} (you)</strong>
                  <span>{me.mood}</span>
                </div>
              </button>
            ) : null}
            {viewerMembers.map((m) => (
              <button
                key={m.id}
                type='button'
                class={css.personRow}
                data-open-member={m.id}
              >
                <Avatar
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={css.memberPortrait}
                  data-size='sm'
                  data-illus={m.illus ? 'true' : 'false'}
                />
                <div>
                  <strong>{m.name}</strong>
                  <span>
                    {m.id === initialRoom.hostId ? 'Host · ' : ''}
                    {m.mood}
                  </span>
                </div>
              </button>
            ))}
            <div class={css.quietLine}>
              +{initialRoom.quietCount} watching quietly
            </div>
          </div>
        </div>
      </div>

      <div
        class={css.chatView}
        id='hg-chat-panel-queue'
        hidden={query.panel !== 'queue'}
      >
        <div
          class={css.sideQueue}
          id='hg-side-queue-list'
        >
          <div class={css.queueList}>
            {sortedQueue.length > 0 ? (
              sortedQueue.map((q) => (
                <div
                  key={q.id}
                  class={css.qRow}
                >
                  <div class={css.qThumb}>
                    <img
                      src={q.thumb}
                      alt=''
                      referrerPolicy='no-referrer'
                      loading='lazy'
                    />
                  </div>
                  <div class={css.qMain}>
                    <strong>{q.title}</strong>
                    <span>
                      {q.duration} · Suggested by {q.by}
                    </span>
                  </div>
                  <div class={css.qActions}>
                    <button
                      action={api.voteHangoutQueue}
                      data={{ queueId: q.id }}
                      class={css.voteBtn}
                    >
                      ▲ {q.votes}
                    </button>
                    <button
                      action={api.playHangoutQueueItem}
                      data={{ roomId: initialRoom.id, queueId: q.id }}
                      class={css.actionGhost}
                      data-play-queue={q.id}
                    >
                      Play
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p class={css.emptyNotice}>
                Queue is open — add a YouTube link above.
              </p>
            )}
          </div>
        </div>
      </div>
    </WindowContext>
  )
}
