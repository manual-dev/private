import { Icon } from '#ui'
import * as hangoutsData from '../data.ts'
import type { ChatMessage, HangoutRoom } from '../data.ts'
import { renderChatText } from '../shared.tsx'
import * as css from './style.css'
function InitialMessages({ room }: { room: HangoutRoom }) {
  const items = room.messages
  return (
    <>
      {items.map((msg: ChatMessage, idx: number) => {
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
          (msg.authorId ? hangoutsData.MEMBERS[msg.authorId] : undefined) ??
          hangoutsData.MEMBERS.nina
        const isHost = msg.authorId === room.hostId
        const replyTarget = msg.replyTo
          ? items.find(
              (m) => m.id === msg.replyTo || m.authorId === msg.replyTo
            )
          : undefined
        const replyAuthor = replyTarget?.authorId
          ? (hangoutsData.MEMBERS[replyTarget.authorId]?.name ?? 'Member')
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
                  <img
                    src={author.avatar}
                    alt={author.name}
                    referrerPolicy='no-referrer'
                    class={css.avatar}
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
                      type='button'
                      class={css.rxChip}
                      data-react-msg={`${msg.id}|${emoji}`}
                      aria-pressed='false'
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
                type='button'
                data-react-msg={`${msg.id}|❤️`}
                title='Heart'
                aria-label='React with heart'
              >
                ❤️
              </button>
              <button
                type='button'
                data-react-msg={`${msg.id}|👏`}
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
              >
                <Icon name='chat-circle' size={13} />
              </button>
            </div>
          </article>
        )
      })}
    </>
  )
}

interface LoungePaneProps {
  initialRoom: HangoutRoom
  totalViewers: number
}

export function LoungePane({
  initialRoom,
  totalViewers
}: LoungePaneProps) {
  const initialPoll = initialRoom.polls[0]
  const pollTotal = initialPoll
    ? initialPoll.options.reduce((sum, o) => sum + o.votes, 0)
    : 0

  return (
    <aside
      class={css.chatPane}
      id='hg-chat-pane'
      aria-label='Lounge chat and participants'
    >
      <header class={css.chatHead}>
        <div class={css.chatTabs} role='tablist'>
          <button
            type='button'
            class={css.ctab}
            role='tab'
            data-chat-tab='chat'
            data-active='true'
          >
            Lounge
          </button>
          <button
            type='button'
            class={css.ctab}
            role='tab'
            data-chat-tab='people'
          >
            People
            <span class={css.tabCount} id='hg-people-count-badge'>
              {totalViewers}
            </span>
          </button>
          <button
            type='button'
            class={css.ctab}
            role='tab'
            data-chat-tab='queue'
          >
            Queue
          </button>
        </div>
        <button
          type='button'
          class={css.iconBtn}
          data-variant='mobile-close'
          id='hg-close-chat-btn'
          aria-label='Close chat drawer'
        >
          <Icon name='x' size={16} />
        </button>
      </header>

      <div class={css.chatView} id='hg-chat-panel-chat'>
        <div class={css.pinnedBar} id='hg-pinned-msg-bar'>
          <div class={css.pbCopy}>
            <span class={css.pbKicker}>Host note</span>
            <p>{initialRoom.pinned}</p>
          </div>
          <button
            type='button'
            class={css.iconBtn}
            data-size='sm'
            data-dismiss-pin='true'
            aria-label='Dismiss host note'
          >
            <Icon name='x' size={13} />
          </button>
        </div>

        <div class={css.miniPoll} id='hg-mini-poll-slot'>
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
                    type='button'
                    class={css.pollOpt}
                    data-vote-poll={`${initialPoll.id}|${idx}`}
                    aria-pressed='false'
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
          <InitialMessages room={initialRoom} />
        </div>

        <div class={css.modeNotice} id='hg-chat-mode-notice' hidden />

        <div class={css.replyPreview} id='hg-reply-preview' hidden>
          <span id='hg-reply-preview-text' />
          <button
            type='button'
            id='hg-cancel-reply-btn'
            aria-label='Cancel reply'
          >
            ×
          </button>
        </div>

        <form class={css.composer} id='hg-chat-form'>
          <div class={css.composerBox}>
            <button
              type='button'
              class={css.ctBtn}
              id='hg-emoji-picker-btn'
              aria-expanded='false'
              aria-controls='hg-emoji-popover'
              title='Insert emoji'
              aria-label='Emoji picker'
            >
              <Icon name='smiley' size={16} />
            </button>
            <button
              type='button'
              class={css.ctBtn}
              id='hg-spoiler-toggle-btn'
              aria-pressed='false'
              title='Mark as spoiler'
              aria-label='Toggle spoiler blur'
            >
              <Icon name='eye-slash' size={15} />
            </button>
            <input
              id='hg-chat-input'
              type='text'
              placeholder='Write a note or timestamp (08:12)…'
              aria-label='Lounge chat message'
              autocomplete='off'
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
            <span id='hg-spoiler-active-hint' hidden>
              Spoiler on
            </span>
          </div>
        </form>
      </div>

      <div class={css.chatView} id='hg-chat-panel-people' hidden>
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
          <div class={css.peopleList} id='hg-people-list' />
        </div>
      </div>

      <div class={css.chatView} id='hg-chat-panel-queue' hidden>
        <div class={css.sideQueue} id='hg-side-queue-list' />
      </div>
    </aside>
  )
}
