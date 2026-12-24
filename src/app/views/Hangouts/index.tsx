import { Icon } from '#ui'
import { Window } from '../Window/index.tsx'
import {
  onHangoutsChange,
  onHangoutsClick,
  onHangoutsInput,
  onHangoutsSubmit,
  onTimelineKeydown
} from './browser.ts'
import {
  CURRENT_USER_ID,
  INITIAL_ROOMS,
  MEMBERS,
  PRESENCE_MOODS,
  QUICK_REACTIONS,
  VIBE_FILTERS,
  formatTimestamp,
  serializeInitialData
} from './data.ts'

import type { ChatMessage, HangoutRoom } from './data.ts'

export const route = '/hangouts'

const TIMESTAMP_RE = /(\b\d{1,2}:\d{2}\b)/g

function renderChatText(text: string) {
  const parts = text.split(TIMESTAMP_RE)
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <button
          key={`${part}-${idx}`}
          type='button'
          class='hg-ts-link'
          data-jump-ts={part}
          title={`Jump timeline to ${part}`}
        >
          {part}
        </button>
      )
    }
    return part
  })
}

function getRoomTotal(room: HangoutRoom): number {
  return room.viewers.length + room.quietCount + 1
}

function renderRoomRow(room: HangoutRoom, isActive: boolean) {
  const total = getRoomTotal(room)
  const statusLabel = room.intermission
    ? 'Intermission'
    : room.status === 'replay'
      ? 'Replay'
      : 'Live'
  const avatars = room.viewers.slice(0, 3).map((id) => MEMBERS[id]).filter(Boolean)

  return (
    <button
      key={room.id}
      type='button'
      class='hg-room-row'
      data-open-room={room.id}
      data-active={isActive ? 'true' : 'false'}
    >
      <div class='hg-r-thumb'>
        <img
          src={room.thumb}
          alt=''
          referrerPolicy='no-referrer'
          loading='lazy'
        />
      </div>
      <div class='hg-r-body'>
        <div class='hg-r-meta'>
          <span
            class={`hg-r-status ${room.status === 'replay' || room.intermission ? 'is-muted' : 'is-live'}`}
          >
            {statusLabel}
          </span>
          <span aria-hidden='true'>·</span>
          <span>{statusLabel === 'Live' && room.vibe === 'Live' ? 'Stream' : room.vibe}</span>
          <span class='hg-r-spacer' />
          <span class='hg-r-count'>{total}</span>
        </div>
        <strong class='hg-r-title'>{room.name}</strong>
        <div class='hg-r-foot'>
          <div
            class='hg-avatar-stack sm'
            aria-hidden='true'
          >
            {avatars.map((m) => (
              <img
                key={m.id}
                src={m.avatar}
                alt=''
                referrerPolicy='no-referrer'
                class={m.illus ? 'is-illus' : ''}
              />
            ))}
          </div>
          <span class='hg-r-track'>{room.nowPlaying}</span>
        </div>
      </div>
    </button>
  )
}

function renderInitialMessages(room: HangoutRoom) {
  const items = room.messages
  return items.map((msg: ChatMessage, idx: number) => {
    if (msg.system) {
      return (
        <div
          key={msg.id}
          class='hg-msg is-system'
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

    const author = (msg.authorId ? MEMBERS[msg.authorId] : undefined) ?? MEMBERS.nina
    const isHost = msg.authorId === room.hostId
    const replyTarget = msg.replyTo
      ? items.find((m) => m.id === msg.replyTo || m.authorId === msg.replyTo)
      : undefined
    const replyAuthor = replyTarget?.authorId
      ? (MEMBERS[replyTarget.authorId]?.name ?? 'Member')
      : ''
    const reactions = Object.entries(msg.reactions ?? {}).filter(
      ([, count]) => count > 0
    )

    return (
      <article
        key={msg.id}
        class={`hg-msg ${grouped ? 'is-grouped' : ''}`}
        data-msg-id={msg.id}
      >
        <div class='hg-msg-gutter'>
          {grouped ? (
            <time class='hg-msg-time-hover'>{msg.time}</time>
          ) : (
            <button
              type='button'
              class='hg-av-btn'
              data-open-member={author.id}
              aria-label={`View ${author.name}'s card`}
            >
              <img
                src={author.avatar}
                alt={author.name}
                referrerPolicy='no-referrer'
                class={`hg-avatar sm ${author.illus ? 'is-illus' : ''}`}
              />
            </button>
          )}
        </div>
        <div class='hg-msg-body'>
          {!grouped && (
            <div class='hg-msg-head'>
              <button
                type='button'
                class='hg-msg-author'
                data-open-member={author.id}
              >
                {author.name}
              </button>
              {isHost && <span class='hg-msg-role'>Host</span>}
              <span aria-hidden='true'>·</span>
              <time class='hg-msg-time'>{msg.time}</time>
            </div>
          )}

          {replyTarget && (
            <div class='hg-msg-quote'>
              <span>{replyAuthor}</span>
              <span class='hg-msg-quote-text'>
                {replyTarget.text.slice(0, 56)}
              </span>
            </div>
          )}

          {msg.spoiler ? (
            <button
              type='button'
              class='hg-msg-text is-spoiler'
              data-reveal-spoiler={msg.id}
              aria-label='Reveal spoiler message'
            >
              {msg.text}
            </button>
          ) : (
            <p class='hg-msg-text'>{renderChatText(msg.text)}</p>
          )}

          {reactions.length > 0 && (
            <div class='hg-msg-rx'>
              {reactions.map(([emoji, count]) => (
                <button
                  key={emoji}
                  type='button'
                  class='hg-rx-chip'
                  data-react-msg={`${msg.id}|${emoji}`}
                  aria-pressed='false'
                >
                  <span>{emoji}</span>
                  <span class='hg-rx-n'>{count}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div class='hg-msg-tools'>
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
            <Icon
              name='chat-circle'
              size={13}
            />
          </button>
        </div>
      </article>
    )
  })
}

export function HangoutsView() {
  const initialRoom = INITIAL_ROOMS[0]
  const host = MEMBERS[initialRoom.hostId] ?? MEMBERS.maya
  const me = MEMBERS[CURRENT_USER_ID] ?? MEMBERS.nina
  const totalViewers = getRoomTotal(initialRoom)
  const pct =
    initialRoom.durationSec > 0
      ? Math.min(1, initialRoom.elapsedSec / initialRoom.durationSec)
      : 0
  const initialPoll = initialRoom.polls[0]
  const pollTotal = initialPoll
    ? initialPoll.options.reduce((sum, o) => sum + o.votes, 0)
    : 0
  const seatAvatars = [me, ...initialRoom.viewers.map((id) => MEMBERS[id])]
    .filter((m, idx, arr) => Boolean(m) && arr.findIndex((x) => x?.id === m?.id) === idx)
    .slice(0, 4)

  return (
    <Window>
      <div
        class='hangouts'
        id='hangouts'
        data-layout='side'
        data-lights='on'
        data-admin='false'
        data-zen='false'
        data-compact='false'
        onclick={onHangoutsClick}
        oninput={onHangoutsInput}
        onchange={onHangoutsChange}
        onsubmit={onHangoutsSubmit}
      >
        <div
          id='hangouts-payload'
          hidden
          data-json={serializeInitialData()}
        />

        <div
          class='hg-lights-scrim'
          id='hg-lights-scrim'
          aria-hidden='true'
        />

        <aside
          class='hg-rooms-pane'
          id='hg-rooms-pane'
          aria-label='Hangout rooms'
        >
          <header class='hg-pane-head'>
            <div class='hg-ph-title'>
              <h2>Hangouts</h2>
              <span
                class='hg-count'
                id='hg-rooms-count'
              >
                {INITIAL_ROOMS.length}
              </span>
            </div>
            <button
              type='button'
              class='hg-text-btn'
              id='hg-admin-mode-btn'
              aria-pressed='false'
              title='Toggle host moderation controls'
            >
              Host mode
            </button>
            <button
              type='button'
              class='hg-icon-btn hg-mobile-close'
              id='hg-close-rooms-btn'
              aria-label='Close rooms drawer'
            >
              <Icon
                name='x'
                size={16}
              />
            </button>
          </header>

          <div class='hg-rooms-controls'>
            <div class='hg-search'>
              <Icon
                name='magnifying-glass'
                size={14}
              />
              <input
                id='hg-room-search'
                type='search'
                placeholder='Search rooms, tracks, topics…'
                aria-label='Filter hangout rooms'
              />
            </div>

            <div
              class='hg-filter-tabs'
              id='hg-vibe-filter'
              role='tablist'
              aria-label='Filter rooms by vibe'
            >
              {VIBE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type='button'
                  class='hg-ftab'
                  role='tab'
                  data-vibe-filter={f.id}
                  aria-selected={f.id === 'all' ? 'true' : 'false'}
                  data-active={f.id === 'all' ? 'true' : 'false'}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div
            class='hg-rooms-scroll'
            id='hg-rooms-list'
          >
            {INITIAL_ROOMS.map((room, idx) => renderRoomRow(room, idx === 0))}
          </div>

          <footer class='hg-rooms-foot'>
            <button
              type='button'
              class='hg-primary-btn full'
              data-action='create-room'
            >
              <Icon
                name='plus'
                size={14}
              />
              <span>Start a room</span>
            </button>
          </footer>
        </aside>

        <section
          class='hg-stage-pane'
          id='hg-main-stage'
          aria-label='Screening room stage'
        >
          <header class='hg-stage-bar'>
            <div class='hg-sb-left'>
              <button
                type='button'
                class='hg-icon-btn hg-mobile-rooms-btn'
                data-action='open-rooms'
                aria-label='Open hangout rooms'
              >
                <Icon
                  name='list-bullets'
                  size={17}
                />
              </button>

              <button
                type='button'
                class='hg-icon-btn hg-zen-desktop'
                id='hg-zen-btn'
                aria-pressed='false'
                title='Focus stage (F)'
                aria-label='Toggle focus mode'
              >
                <Icon
                  name='sidebar-simple'
                  size={16}
                />
              </button>

              <div class='hg-stage-heading'>
                <div class='hg-sh-eyebrow'>
                  <span
                    class='hg-sh-status is-live'
                    id='hg-stage-status-text'
                    data-kind='live'
                  >
                    Live
                  </span>
                  <span aria-hidden='true'>·</span>
                  <span id='hg-stage-vibe'>
                    {initialRoom.status === 'live' && initialRoom.vibe === 'Live'
                      ? 'Stream'
                      : initialRoom.vibe}
                  </span>
                  <span aria-hidden='true'>·</span>
                  <span id='hg-stage-started'>{initialRoom.startedLabel}</span>
                </div>
                <h1
                  class='hg-sh-title'
                  id='hg-stage-room-title'
                >
                  {initialRoom.name}
                </h1>
              </div>
            </div>

            <div class='hg-sb-right'>
              <div
                class='hg-layout-tabs'
                id='hg-layout-tabs'
                role='tablist'
                aria-label='Stage layout'
              >
                <span
                  class='hg-tab-glider'
                  id='hg-layout-glider'
                  aria-hidden='true'
                />
                <button
                  type='button'
                  class='hg-lt-btn'
                  role='tab'
                  data-set-layout='side'
                  data-active='true'
                >
                  Side
                </button>
                <button
                  type='button'
                  class='hg-lt-btn'
                  role='tab'
                  data-set-layout='below'
                >
                  Below
                </button>
                <button
                  type='button'
                  class='hg-lt-btn'
                  role='tab'
                  data-set-layout='cinema'
                >
                  Cinema
                </button>
              </div>

              <button
                type='button'
                class='hg-ghost-btn hg-admin-cta'
                id='hg-open-yt-modal-btn'
                title='Change stream link'
              >
                <Icon
                  name='link'
                  size={14}
                />
                <span>Set stream</span>
              </button>

              <button
                type='button'
                class='hg-icon-btn'
                id='hg-lights-btn'
                aria-pressed='false'
                title='Dim lights (L)'
                aria-label='Dim room lights'
              >
                <Icon
                  name='moon-stars'
                  size={16}
                />
              </button>

              <button
                type='button'
                class='hg-icon-btn'
                id='hg-prefs-trigger'
                aria-expanded='false'
                aria-controls='hg-prefs-popover'
                title='Room preferences and privacy'
                aria-label='Preferences and privacy'
              >
                <Icon
                  name='sliders-horizontal'
                  size={16}
                />
              </button>

              <button
                type='button'
                class='hg-icon-btn hg-mobile-chat-btn'
                data-action='open-chat'
                aria-label='Open lounge chat'
              >
                <Icon
                  name='chat-circle'
                  size={17}
                />
              </button>
            </div>
          </header>

          <div
            class='hg-stage-scroll'
            id='hg-stage-scroll'
          >
            <div class='hg-theater-wrap'>
              <section
                class='hg-theater-frame'
                id='hg-theater-frame'
                aria-label='Screening player'
              >
                <div
                  class='hg-theater-glow'
                  aria-hidden='true'
                />
                <div
                  class='hg-screen-box'
                  id='hg-screen-box'
                >
                  <div
                    class='hg-screen-curtain'
                    id='hg-screen-curtain'
                  >
                    <img
                      id='hg-curtain-img'
                      src={initialRoom.thumb}
                      alt={initialRoom.name}
                      referrerPolicy='no-referrer'
                      class='hg-curtain-bg'
                    />
                    <div
                      class='hg-curtain-scrim'
                      aria-hidden='true'
                    />
                    <div class='hg-curtain-center'>
                      <p
                        class='hg-curtain-kicker'
                        id='hg-curtain-kicker'
                      >
                        No-cookie screening · {initialRoom.nowPlaying}
                      </p>
                      <h2 id='hg-curtain-title'>{initialRoom.name}</h2>
                      <p
                        class='hg-curtain-sub'
                        id='hg-curtain-sub'
                      >
                        Loads directly from youtube-nocookie.com only when you
                        click tune in.
                      </p>
                      <div class='hg-curtain-actions'>
                        <button
                          type='button'
                          class='hg-primary-btn lg'
                          id='hg-tune-in-btn'
                        >
                          <Icon
                            name='play'
                            size={15}
                            weight='fill'
                          />
                          <span>Tune in</span>
                        </button>
                        <a
                          class='hg-curtain-link'
                          id='hg-open-yt-external'
                          href={`https://www.youtube.com/watch?v=${initialRoom.ytId}`}
                          target='_blank'
                          rel='noopener noreferrer'
                        >
                          Open on YouTube ↗
                        </a>
                      </div>
                    </div>
                  </div>

                  <div
                    class='hg-intermission'
                    id='hg-intermission-slate'
                    hidden
                  >
                    <strong>Intermission</strong>
                    <p id='hg-intermission-note'>
                      {initialRoom.intermissionNote}
                    </p>
                    <button
                      type='button'
                      class='hg-primary-btn hg-admin-only'
                      id='hg-end-intermission-btn'
                    >
                      Resume screening
                    </button>
                  </div>

                  <div
                    class='hg-embed-host'
                    id='hg-embed-host'
                    hidden
                  />

                  <div
                    class='hg-burst-layer'
                    id='hg-reaction-burst-layer'
                    aria-hidden='true'
                  />
                </div>
              </section>

              <section
                class='hg-timeline-bar'
                aria-label='Screening timeline and moments'
              >
                <div class='hg-tl-head'>
                  <div class='hg-tl-now'>
                    <button
                      type='button'
                      class='hg-tl-play'
                      id='hg-sync-play-btn'
                      aria-pressed='true'
                      aria-label='Pause or resume room clock'
                    >
                      <Icon
                        name='pause'
                        size={13}
                        weight='fill'
                      />
                    </button>
                    <span
                      class='hg-tl-time'
                      id='hg-tl-time'
                    >
                      {formatTimestamp(initialRoom.elapsedSec)}
                    </span>
                    <span class='hg-tl-sep'>/</span>
                    <span
                      class='hg-tl-dur'
                      id='hg-tl-dur'
                    >
                      {formatTimestamp(initialRoom.durationSec)}
                    </span>
                    <span aria-hidden='true'>·</span>
                    <span
                      class='hg-tl-track'
                      id='hg-tl-track'
                    >
                      {initialRoom.nowPlaying}
                    </span>
                  </div>

                  <div class='hg-tl-actions'>
                    <button
                      type='button'
                      class='hg-tl-btn'
                      id='hg-resync-btn'
                      title='Resync with room'
                    >
                      <Icon
                        name='arrows-clockwise'
                        size={13}
                      />
                      <span>Synced</span>
                    </button>
                    <button
                      type='button'
                      class='hg-tl-btn is-accent'
                      id='hg-mark-moment-btn'
                      title='Bookmark current moment (M)'
                    >
                      <Icon
                        name='flag'
                        size={13}
                      />
                      <span>Mark moment</span>
                    </button>
                    <button
                      type='button'
                      class='hg-tl-btn'
                      id='hg-reload-embed-btn'
                      hidden
                    >
                      Close player
                    </button>
                  </div>
                </div>

                <div
                  class='hg-tl-rail'
                  id='hg-tl-rail'
                  role='slider'
                  tabIndex={0}
                  aria-label='Screening progress'
                  aria-valuemin={0}
                  aria-valuemax={initialRoom.durationSec}
                  aria-valuenow={initialRoom.elapsedSec}
                  onkeydown={onTimelineKeydown}
                >
                  <div
                    class='hg-tl-fill'
                    id='hg-tl-fill'
                    style={{ transform: `scaleX(${pct})` }}
                  />
                  <div
                    class='hg-tl-markers'
                    id='hg-tl-markers'
                  >
                    {initialRoom.moments.map((mo) => {
                      const pos = Math.min(
                        99,
                        Math.max(1, (mo.atSec / initialRoom.durationSec) * 100)
                      )
                      return (
                        <button
                          key={mo.id}
                          type='button'
                          class={`hg-tl-dot ${mo.shared ? 'is-shared' : 'is-private'}`}
                          style={{ left: `${pos}%` }}
                          data-jump-sec={String(mo.atSec)}
                          title={`${formatTimestamp(mo.atSec)} — ${mo.label}`}
                          aria-label={`Jump to ${formatTimestamp(mo.atSec)}: ${mo.label}`}
                        />
                      )
                    })}
                  </div>
                </div>
              </section>

              <section
                class='hg-presence-deck'
                aria-label='Room presence and reactions'
              >
                <div class='hg-pd-left'>
                  <button
                    type='button'
                    class='hg-presence-btn'
                    id='hg-stage-viewers-btn'
                    title='See who is in the room'
                  >
                    <div
                      class='hg-avatar-stack md'
                      aria-hidden='true'
                    >
                      {seatAvatars.map((m) => (
                        <img
                          key={m.id}
                          src={m.avatar}
                          alt=''
                          referrerPolicy='no-referrer'
                          class={m.illus ? 'is-illus' : ''}
                        />
                      ))}
                    </div>
                    <span class='hg-presence-text'>
                      <strong id='hg-stage-viewer-count'>
                        {totalViewers} here
                      </strong>
                      <span aria-hidden='true'>·</span>
                      <span id='hg-stage-host-name'>Host: {host.name}</span>
                    </span>
                  </button>

                  <label class='hg-mood-wrap'>
                    <span class='sr-only'>Your room status</span>
                    <select
                      id='hg-my-mood-select'
                      aria-label='Your room status'
                    >
                      {PRESENCE_MOODS.map((mood) => (
                        <option
                          key={mood}
                          value={mood}
                        >
                          {mood}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div
                  class='hg-pd-reactions'
                  role='group'
                  aria-label='Send floating reaction'
                >
                  {QUICK_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type='button'
                      class='hg-rx-btn'
                      data-send-reaction={emoji}
                      aria-label={`Send ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <div class='hg-pd-right'>
                  <button
                    type='button'
                    class='hg-icon-btn'
                    id='hg-toggle-bursts-btn'
                    aria-pressed='true'
                    title='Toggle floating reactions'
                    aria-label='Toggle floating reactions'
                  >
                    <Icon
                      name='smiley'
                      size={16}
                    />
                  </button>
                  <button
                    type='button'
                    class='hg-icon-btn'
                    id='hg-save-room-btn'
                    aria-pressed='true'
                    title='Save room'
                    aria-label='Save room'
                  >
                    <Icon
                      name='bookmark-simple'
                      size={16}
                    />
                  </button>
                  <button
                    type='button'
                    class='hg-icon-btn'
                    id='hg-copy-invite-btn'
                    title='Copy invite link'
                    aria-label='Copy invite link'
                  >
                    <Icon
                      name='link'
                      size={16}
                    />
                  </button>
                </div>
              </section>

              <div
                class='hg-host-strip'
                id='hg-admin-strip'
              >
                <div class='hg-hs-left'>
                  <span class='hg-hs-label'>Host controls</span>
                  <button
                    type='button'
                    class='hg-hs-btn is-primary'
                    data-action='open-yt-modal'
                  >
                    Change stream
                  </button>
                  <button
                    type='button'
                    class='hg-hs-btn'
                    id='hg-admin-intermission-btn'
                    aria-pressed='false'
                  >
                    Intermission
                  </button>
                  <button
                    type='button'
                    class='hg-hs-btn'
                    id='hg-admin-emoji-only-btn'
                    aria-pressed='false'
                  >
                    Emoji-only
                  </button>
                  <button
                    type='button'
                    class='hg-hs-btn'
                    id='hg-admin-poll-btn'
                  >
                    New poll
                  </button>
                </div>
                <div class='hg-hs-right'>
                  <label class='hg-hs-select'>
                    <span>Slow mode</span>
                    <select
                      id='hg-admin-slow-select'
                      aria-label='Chat slow mode'
                    >
                      <option value='0'>Off</option>
                      <option value='10'>10s</option>
                      <option value='30'>30s</option>
                    </select>
                  </label>
                  <button
                    type='button'
                    class='hg-hs-btn is-danger'
                    id='hg-admin-clear-chat-btn'
                  >
                    Clear chat
                  </button>
                </div>
              </div>

              <section
                class='hg-details'
                aria-label='Screening details'
              >
                <div
                  class='hg-details-tabs'
                  role='tablist'
                >
                  <button
                    type='button'
                    class='hg-dtab'
                    role='tab'
                    data-stage-tab='overview'
                    data-active='true'
                  >
                    Overview
                  </button>
                  <button
                    type='button'
                    class='hg-dtab'
                    role='tab'
                    data-stage-tab='queue'
                  >
                    Up Next
                    <span
                      class='hg-tab-count'
                      id='hg-queue-count-badge'
                    >
                      {initialRoom.queue.length}
                    </span>
                  </button>
                  <button
                    type='button'
                    class='hg-dtab'
                    role='tab'
                    data-stage-tab='polls'
                  >
                    Polls
                  </button>
                  <button
                    type='button'
                    class='hg-dtab'
                    role='tab'
                    data-stage-tab='moments'
                  >
                    Moments
                    <span
                      class='hg-tab-count'
                      id='hg-moments-count-badge'
                    >
                      {initialRoom.moments.length}
                    </span>
                  </button>
                </div>

                <div
                  class='hg-dpanel'
                  id='hg-stage-panel-overview'
                >
                  <div class='hg-overview-grid'>
                    <div class='hg-ov-col'>
                      <h3>About this screening</h3>
                      <p>{initialRoom.desc}</p>
                      <div class='hg-ov-meta'>
                        {initialRoom.topics.map((t, i) => (
                          <span key={t}>
                            {i > 0 ? ' · ' : ''}#{t}
                          </span>
                        ))}
                        <span> · YouTube no-cookie</span>
                      </div>
                    </div>
                    <div class='hg-ov-col'>
                      <h3>Recent moments</h3>
                      <div class='hg-ov-moments'>
                        {initialRoom.moments.slice(0, 3).map((mo) => (
                          <button
                            key={mo.id}
                            type='button'
                            class='hg-moment-row'
                            data-jump-sec={String(mo.atSec)}
                          >
                            <span class='hg-mo-ts'>
                              {formatTimestamp(mo.atSec)}
                            </span>
                            <span class='hg-mo-lbl'>{mo.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  class='hg-dpanel'
                  id='hg-stage-panel-queue'
                  hidden
                >
                  <form
                    class='hg-inline-form'
                    id='hg-queue-add-form'
                  >
                    <input
                      id='hg-queue-url-input'
                      type='text'
                      placeholder='Paste a YouTube link for Up Next…'
                      aria-label='Suggest YouTube URL'
                      required
                    />
                    <input
                      id='hg-queue-title-input'
                      type='text'
                      placeholder='Short title (optional)'
                      aria-label='Video title'
                    />
                    <button
                      type='submit'
                      class='hg-primary-btn'
                    >
                      Add to queue
                    </button>
                  </form>
                  <div
                    class='hg-queue-list'
                    id='hg-queue-list'
                  />
                </div>

                <div
                  class='hg-dpanel'
                  id='hg-stage-panel-polls'
                  hidden
                >
                  <div
                    class='hg-polls-stack'
                    id='hg-stage-polls-list'
                  />
                </div>

                <div
                  class='hg-dpanel'
                  id='hg-stage-panel-moments'
                  hidden
                >
                  <form
                    class='hg-inline-form is-note'
                    id='hg-stage-note-form'
                  >
                    <input
                      id='hg-stage-note-input'
                      type='text'
                      placeholder='Save a thought at the current timestamp…'
                      aria-label='Moment note'
                    />
                    <button
                      type='submit'
                      class='hg-primary-btn'
                    >
                      Save moment
                    </button>
                  </form>
                  <div
                    class='hg-moments-list'
                    id='hg-stage-moments-list'
                  />
                </div>
              </section>
            </div>
          </div>
        </section>

        <aside
          class='hg-chat-pane'
          id='hg-chat-pane'
          aria-label='Lounge chat and participants'
        >
          <header class='hg-chat-head'>
            <div
              class='hg-chat-tabs'
              role='tablist'
            >
              <button
                type='button'
                class='hg-ctab'
                role='tab'
                data-chat-tab='chat'
                data-active='true'
              >
                Lounge
              </button>
              <button
                type='button'
                class='hg-ctab'
                role='tab'
                data-chat-tab='people'
              >
                People
                <span
                  class='hg-tab-count'
                  id='hg-people-count-badge'
                >
                  {totalViewers}
                </span>
              </button>
              <button
                type='button'
                class='hg-ctab'
                role='tab'
                data-chat-tab='queue'
              >
                Queue
              </button>
            </div>
            <button
              type='button'
              class='hg-icon-btn hg-mobile-close'
              id='hg-close-chat-btn'
              aria-label='Close chat drawer'
            >
              <Icon
                name='x'
                size={16}
              />
            </button>
          </header>

          <div
            class='hg-chat-view'
            id='hg-chat-panel-chat'
          >
            <div
              class='hg-pinned-bar'
              id='hg-pinned-msg-bar'
            >
              <div class='hg-pb-copy'>
                <span class='hg-pb-kicker'>Host note</span>
                <p>{initialRoom.pinned}</p>
              </div>
              <button
                type='button'
                class='hg-icon-btn sm'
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
              class='hg-mini-poll'
              id='hg-mini-poll-slot'
            >
              {initialPoll && (
                <div class='hg-poll-card'>
                  <div class='hg-pc-head'>
                    <strong>{initialPoll.question}</strong>
                    <span>{pollTotal} votes</span>
                  </div>
                  {initialPoll.options.map((opt, idx) => {
                    const ratio = pollTotal > 0 ? opt.votes / pollTotal : 0
                    const pctLabel = Math.round(ratio * 100)
                    return (
                      <button
                        key={opt.label}
                        type='button'
                        class='hg-poll-opt'
                        data-vote-poll={`${initialPoll.id}|${idx}`}
                        aria-pressed='false'
                      >
                        <span
                          class='hg-po-fill'
                          style={{ transform: `scaleX(${ratio})` }}
                        />
                        <span class='hg-po-lbl'>{opt.label}</span>
                        <span class='hg-po-pct'>{pctLabel}%</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div
              class='hg-messages'
              id='hg-chat-messages'
              role='log'
              aria-live='polite'
            >
              {renderInitialMessages(initialRoom)}
            </div>

            <div
              class='hg-mode-notice'
              id='hg-chat-mode-notice'
              hidden
            />

            <div
              class='hg-reply-preview'
              id='hg-reply-preview'
              hidden
            >
              <span id='hg-reply-preview-text' />
              <button
                type='button'
                id='hg-cancel-reply-btn'
                aria-label='Cancel reply'
              >
                ×
              </button>
            </div>

            <form
              class='hg-composer'
              id='hg-chat-form'
            >
              <div class='hg-composer-box'>
                <button
                  type='button'
                  class='hg-ct-btn'
                  id='hg-emoji-picker-btn'
                  aria-expanded='false'
                  aria-controls='hg-emoji-popover'
                  title='Insert emoji'
                  aria-label='Emoji picker'
                >
                  <Icon
                    name='smiley'
                    size={16}
                  />
                </button>
                <button
                  type='button'
                  class='hg-ct-btn'
                  id='hg-spoiler-toggle-btn'
                  aria-pressed='false'
                  title='Mark as spoiler'
                  aria-label='Toggle spoiler blur'
                >
                  <Icon
                    name='eye-slash'
                    size={15}
                  />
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
                  class='hg-send-btn'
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
              <div class='hg-composer-hint'>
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
            </form>
          </div>

          <div
            class='hg-chat-view'
            id='hg-chat-panel-people'
            hidden
          >
            <div class='hg-people-scroll'>
              <div class='hg-vis-row'>
                <label class='hg-toggle-row'>
                  <span>Show my presence in this room</span>
                  <input
                    type='checkbox'
                    id='hg-room-vis-toggle'
                    checked
                  />
                </label>
                <p>No follower counts or history trails — quiet presence only.</p>
              </div>
              <div
                class='hg-people-list'
                id='hg-people-list'
              />
            </div>
          </div>

          <div
            class='hg-chat-view'
            id='hg-chat-panel-queue'
            hidden
          >
            <div
              class='hg-side-queue'
              id='hg-side-queue-list'
            />
          </div>
        </aside>

        <div
          class='hg-popover hg-emoji-pop'
          id='hg-emoji-popover'
          hidden
          role='dialog'
          aria-label='Emoji picker'
        >
          <div
            class='hg-ep-cats'
            id='hg-emoji-cats'
          />
          <div
            class='hg-ep-grid'
            id='hg-emoji-grid'
          />
        </div>

        <div
          class='hg-popover hg-member-pop'
          id='hg-member-card-pop'
          hidden
          role='dialog'
          aria-label='Member card'
        />

        <div
          class='hg-popover hg-prefs-pop'
          id='hg-prefs-popover'
          hidden
          role='dialog'
          aria-label='Preferences and privacy'
        >
          <div class='hg-pop-head'>
            <strong>Room preferences</strong>
            <span>Local only</span>
          </div>
          <div class='hg-pop-me'>
            <img
              src={me.avatar}
              alt={me.name}
              referrerPolicy='no-referrer'
              class='hg-avatar'
            />
            <div>
              <strong>{me.name}</strong>
              <span>
                {me.handle} · {me.role}
              </span>
            </div>
          </div>
          <label class='hg-toggle-row'>
            <span>Show my presence card</span>
            <input
              type='checkbox'
              id='hg-pref-show-card'
              checked
            />
          </label>
          <label class='hg-toggle-row'>
            <span>Floating emoji bursts</span>
            <input
              type='checkbox'
              id='hg-pref-bursts'
              checked
            />
          </label>
          <label class='hg-toggle-row'>
            <span>Compact chat spacing</span>
            <input
              type='checkbox'
              id='hg-pref-compact-chat'
            />
          </label>
          <label class='hg-toggle-row'>
            <span>Auto-veil spoiler messages</span>
            <input
              type='checkbox'
              id='hg-pref-spoilers'
              checked
            />
          </label>
        </div>

        <div
          class='hg-modal-backdrop'
          id='hg-yt-link-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-ytm-heading'
        >
          <form
            class='hg-modal-box'
            id='hg-yt-link-form'
          >
            <div class='hg-modal-head'>
              <h3 id='hg-ytm-heading'>Set screening stream</h3>
              <button
                type='button'
                class='hg-icon-btn'
                data-action='close-yt-modal'
                aria-label='Close'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>
            <div class='hg-modal-body'>
              <label class='hg-field'>
                <span>YouTube watch, live, or share link</span>
                <input
                  id='hg-yt-url-input'
                  type='text'
                  placeholder='https://www.youtube.com/watch?v=…'
                  required
                />
              </label>
              <div
                class='hg-yt-preview'
                id='hg-yt-parse-preview'
              >
                Paste any YouTube watch, live, embed, or share URL.
              </div>
              <div class='hg-presets-wrap'>
                <span class='hg-field-sub'>Curated presets</span>
                <div
                  class='hg-presets'
                  id='hg-yt-presets'
                />
              </div>
              <label class='hg-field'>
                <span>Intermission note</span>
                <input
                  id='hg-yt-note-input'
                  type='text'
                  placeholder='Short note shown when screening pauses'
                />
              </label>
              <label class='hg-toggle-row'>
                <span>Use privacy-enhanced youtube-nocookie.com</span>
                <input
                  type='checkbox'
                  id='hg-yt-nocookie-chk'
                  checked
                />
              </label>
            </div>
            <div class='hg-modal-foot'>
              <button
                type='button'
                class='hg-ghost-btn'
                data-action='close-yt-modal'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='hg-primary-btn'
              >
                Update stream
              </button>
            </div>
          </form>
        </div>

        <div
          class='hg-modal-backdrop'
          id='hg-create-room-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-crm-heading'
        >
          <form
            class='hg-modal-box'
            id='hg-create-room-form'
          >
            <div class='hg-modal-head'>
              <h3 id='hg-crm-heading'>Start a hangout room</h3>
              <button
                type='button'
                class='hg-icon-btn'
                data-action='close-create-room'
                aria-label='Close'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>
            <div class='hg-modal-body'>
              <label class='hg-field'>
                <span>Room name</span>
                <input
                  id='hg-cr-name'
                  type='text'
                  placeholder='e.g. Friday Indie Short Screening'
                  required
                />
              </label>
              <div class='hg-grid-2'>
                <label class='hg-field'>
                  <span>Vibe</span>
                  <select id='hg-cr-vibe'>
                    <option value='Music'>Music</option>
                    <option value='Cinema'>Cinema</option>
                    <option value='Nature'>Nature</option>
                    <option value='Live'>Live</option>
                  </select>
                </label>
                <label class='hg-field'>
                  <span>Slow mode</span>
                  <select id='hg-cr-slow'>
                    <option value='0'>Off</option>
                    <option value='10'>10s cooldown</option>
                    <option value='30'>30s cooldown</option>
                  </select>
                </label>
              </div>
              <label class='hg-field'>
                <span>YouTube URL</span>
                <input
                  id='hg-cr-yt-url'
                  type='text'
                  placeholder='https://www.youtube.com/watch?v=…'
                  required
                />
              </label>
              <label class='hg-field'>
                <span>Description</span>
                <textarea
                  id='hg-cr-desc'
                  rows={2}
                  placeholder='What are we watching or listening to together?'
                />
              </label>
            </div>
            <div class='hg-modal-foot'>
              <button
                type='button'
                class='hg-ghost-btn'
                data-action='close-create-room'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='hg-primary-btn'
              >
                Open room
              </button>
            </div>
          </form>
        </div>

        <div
          class='hg-modal-backdrop'
          id='hg-poll-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-pm-heading'
        >
          <form
            class='hg-modal-box small'
            id='hg-poll-form'
          >
            <div class='hg-modal-head'>
              <h3 id='hg-pm-heading'>New room poll</h3>
              <button
                type='button'
                class='hg-icon-btn'
                data-action='close-poll-modal'
                aria-label='Close'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>
            <div class='hg-modal-body'>
              <label class='hg-field'>
                <span>Question</span>
                <input
                  id='hg-poll-q'
                  type='text'
                  placeholder='What should we queue next?'
                  required
                />
              </label>
              <label class='hg-field'>
                <span>Options (one per line, 2–4 lines)</span>
                <textarea
                  id='hg-poll-opts'
                  rows={4}
                  placeholder={
                    'Rainy Tokyo walk\nSynthwave studio live\nSpace station feed'
                  }
                  required
                />
              </label>
            </div>
            <div class='hg-modal-foot'>
              <button
                type='button'
                class='hg-ghost-btn'
                data-action='close-poll-modal'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='hg-primary-btn'
              >
                Post poll
              </button>
            </div>
          </form>
        </div>

        <div
          class='hg-drawer-scrim'
          id='hg-scrim'
          hidden
        />

        <div
          class='hg-palette-backdrop'
          id='hg-palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Hangout commands'
        >
          <div class='hg-palette-box'>
            <div class='hg-pal-input-row'>
              <Icon
                name='magnifying-glass'
                size={16}
              />
              <input
                id='hg-palette-input'
                type='text'
                placeholder='Jump to room, layout, dim lights, or mark moment…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div
              class='hg-pal-list'
              id='hg-palette-list'
            />
          </div>
        </div>
      </div>
    </Window>
  )
}

export default HangoutsView
