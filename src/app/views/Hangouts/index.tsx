import * as css from './style.css'
import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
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
          class={css.tsLink}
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
      class={css.roomRow}
      data-open-room={room.id}
      data-active={isActive ? 'true' : 'false'}
    >
      <div class={css.rThumb}>
        <img
          src={room.thumb}
          alt=''
          referrerPolicy='no-referrer'
          loading='lazy'
        />
      </div>
      <div class={css.rBody}>
        <div class={css.rMeta}>
          <span
            class={`${css.rStatus} ${room.status === 'replay' || room.intermission ? css.muted : css.live}`}
          >
            {statusLabel}
          </span>
          <span aria-hidden='true'>·</span>
          <span>{statusLabel === 'Live' && room.vibe === 'Live' ? 'Stream' : room.vibe}</span>
          <span class={css.rSpacer} />
          <span class={css.rCount}>{total}</span>
        </div>
        <strong class={css.rTitle}>{room.name}</strong>
        <div class={css.rFoot}>
          <div
            class={`${css.avatarStack} ${css.sm}`}
            aria-hidden='true'
          >
            {avatars.map((m) => (
              <img
                key={m.id}
                src={m.avatar}
                alt=''
                referrerPolicy='no-referrer'
                class={m.illus ? css.illus : undefined}
              />
            ))}
          </div>
          <span class={css.rTrack}>{room.nowPlaying}</span>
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
          class={`${css.msg} ${css.system}`}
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
        class={`${css.msg} ${grouped ? css.grouped : ''}`.trim()}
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
                class={`${css.avatar} ${css.sm} ${author.illus ? css.illus : ''}`.trim()}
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
              class={`${css.msgText} ${css.spoiler}`}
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
    <Shell>
    <Window>
      <div
        class={css.root}
        id='hangouts'
        data-layout='side'
        data-lights='on'
        data-admin='false'
        data-zen='false'
        data-compact='false'
        onclick={browser.handleClick}
        oninput={browser.handleInput}
        onchange={browser.handleChange}
        onsubmit={browser.handleSubmit}
      >
        <div
          id='hangouts-payload'
          hidden
          data-json={serializeInitialData()}
        />

        <div
          class={css.lightsScrim}
          id='hg-lights-scrim'
          aria-hidden='true'
        />

        <aside
          class={css.roomsPane}
          id='hg-rooms-pane'
          aria-label='Hangout rooms'
        >
          <header class={css.paneHead}>
            <div class={css.phTitle}>
              <h2>Hangouts</h2>
              <span
                class={css.count}
                id='hg-rooms-count'
              >
                {INITIAL_ROOMS.length}
              </span>
            </div>
            <button
              type='button'
              class={css.textBtn}
              id='hg-admin-mode-btn'
              aria-pressed='false'
              title='Toggle host moderation controls'
            >
              Host mode
            </button>
            <button
              type='button'
              class={`${css.iconBtn} ${css.mobileClose}`}
              id='hg-close-rooms-btn'
              aria-label='Close rooms drawer'
            >
              <Icon
                name='x'
                size={16}
              />
            </button>
          </header>

          <div class={css.roomsControls}>
            <div class={css.search}>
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
              class={css.filterTabs}
              id='hg-vibe-filter'
              role='tablist'
              aria-label='Filter rooms by vibe'
            >
              {VIBE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type='button'
                  class={css.ftab}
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
            class={css.roomsScroll}
            id='hg-rooms-list'
          >
            {INITIAL_ROOMS.map((room, idx) => renderRoomRow(room, idx === 0))}
          </div>

          <footer class={css.roomsFoot}>
            <button
              type='button'
              class={`${css.primaryBtn} ${css.full}`}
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
          class={css.stagePane}
          id='hg-main-stage'
          aria-label='Screening room stage'
        >
          <header class={css.stageBar}>
            <div class={css.sbLeft}>
              <button
                type='button'
                class={`${css.iconBtn} ${css.mobileRoomsBtn}`}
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
                class={`${css.iconBtn} ${css.zenDesktop}`}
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

              <div class={css.stageHeading}>
                <div class={css.shEyebrow}>
                  <span
                    class={`${css.shStatus} ${css.live}`}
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
                  class={css.shTitle}
                  id='hg-stage-room-title'
                >
                  {initialRoom.name}
                </h1>
              </div>
            </div>

            <div class={css.sbRight}>
              <div
                class={css.layoutTabs}
                id='hg-layout-tabs'
                role='tablist'
                aria-label='Stage layout'
              >
                <span
                  class={css.tabGlider}
                  id='hg-layout-glider'
                  aria-hidden='true'
                />
                <button
                  type='button'
                  class={css.ltBtn}
                  role='tab'
                  data-set-layout='side'
                  data-active='true'
                >
                  Side
                </button>
                <button
                  type='button'
                  class={css.ltBtn}
                  role='tab'
                  data-set-layout='below'
                >
                  Below
                </button>
                <button
                  type='button'
                  class={css.ltBtn}
                  role='tab'
                  data-set-layout='cinema'
                >
                  Cinema
                </button>
              </div>

              <button
                type='button'
                class={`${css.ghostBtn} ${css.adminCta}`}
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
                class={css.iconBtn}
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
                class={css.iconBtn}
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
                class={`${css.iconBtn} ${css.mobileChatBtn}`}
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
            class={css.stageScroll}
            id='hg-stage-scroll'
          >
            <div class={css.theaterWrap}>
              <section
                class={css.theaterFrame}
                id='hg-theater-frame'
                aria-label='Screening player'
              >
                <div
                  class={css.theaterGlow}
                  aria-hidden='true'
                />
                <div
                  class={css.screenBox}
                  id='hg-screen-box'
                >
                  <div
                    class={css.screenCurtain}
                    id='hg-screen-curtain'
                  >
                    <img
                      id='hg-curtain-img'
                      src={initialRoom.thumb}
                      alt={initialRoom.name}
                      referrerPolicy='no-referrer'
                      class={css.curtainBg}
                    />
                    <div
                      class={css.curtainScrim}
                      aria-hidden='true'
                    />
                    <div class={css.curtainCenter}>
                      <p
                        class={css.curtainKicker}
                        id='hg-curtain-kicker'
                      >
                        No-cookie screening · {initialRoom.nowPlaying}
                      </p>
                      <h2 id='hg-curtain-title'>{initialRoom.name}</h2>
                      <p
                        class={css.curtainSub}
                        id='hg-curtain-sub'
                      >
                        Loads directly from youtube-nocookie.com only when you
                        click tune in.
                      </p>
                      <div class={css.curtainActions}>
                        <button
                          type='button'
                          class={`${css.primaryBtn} ${css.lg}`}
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
                          class={css.curtainLink}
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
                    class={css.intermission}
                    id='hg-intermission-slate'
                    hidden
                  >
                    <strong>Intermission</strong>
                    <p id='hg-intermission-note'>
                      {initialRoom.intermissionNote}
                    </p>
                    <button
                      type='button'
                      class={`${css.primaryBtn} ${css.adminOnly}`}
                      id='hg-end-intermission-btn'
                    >
                      Resume screening
                    </button>
                  </div>

                  <div
                    class={css.embedHost}
                    id='hg-embed-host'
                    hidden
                  />

                  <div
                    class={css.burstLayer}
                    id='hg-reaction-burst-layer'
                    aria-hidden='true'
                  />
                </div>
              </section>

              <section
                class={css.timelineBar}
                aria-label='Screening timeline and moments'
              >
                <div class={css.tlHead}>
                  <div class={css.tlNow}>
                    <button
                      type='button'
                      class={css.tlPlay}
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
                      class={css.tlTime}
                      id='hg-tl-time'
                    >
                      {formatTimestamp(initialRoom.elapsedSec)}
                    </span>
                    <span >/</span>
                    <span
                      
                      id='hg-tl-dur'
                    >
                      {formatTimestamp(initialRoom.durationSec)}
                    </span>
                    <span aria-hidden='true'>·</span>
                    <span
                      class={css.tlTrack}
                      id='hg-tl-track'
                    >
                      {initialRoom.nowPlaying}
                    </span>
                  </div>

                  <div class={css.tlActions}>
                    <button
                      type='button'
                      class={css.tlBtn}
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
                      class={`${css.tlBtn} ${css.accent}`}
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
                      class={css.tlBtn}
                      id='hg-reload-embed-btn'
                      hidden
                    >
                      Close player
                    </button>
                  </div>
                </div>

                <div
                  class={css.tlRail}
                  id='hg-tl-rail'
                  role='slider'
                  tabIndex={0}
                  aria-label='Screening progress'
                  aria-valuemin={0}
                  aria-valuemax={initialRoom.durationSec}
                  aria-valuenow={initialRoom.elapsedSec}
                  onkeydown={browser.seekWithKeyboard}
                >
                  <div
                    class={css.tlFill}
                    id='hg-tl-fill'
                    style={{ transform: `scaleX(${pct})` }}
                  />
                  <div
                    class={css.tlMarkers}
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
                          class={mo.shared ? css.tlDot : `${css.tlDot} ${css.private}`}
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
                class={css.presenceDeck}
                aria-label='Room presence and reactions'
              >
                <div class={css.pdLeft}>
                  <button
                    type='button'
                    class={css.presenceBtn}
                    id='hg-stage-viewers-btn'
                    title='See who is in the room'
                  >
                    <div
                      class={`${css.avatarStack} ${css.md}`}
                      aria-hidden='true'
                    >
                      {seatAvatars.map((m) => (
                        <img
                          key={m.id}
                          src={m.avatar}
                          alt=''
                          referrerPolicy='no-referrer'
                          class={m.illus ? css.illus : undefined}
                        />
                      ))}
                    </div>
                    <span class={css.presenceText}>
                      <strong id='hg-stage-viewer-count'>
                        {totalViewers} here
                      </strong>
                      <span aria-hidden='true'>·</span>
                      <span id='hg-stage-host-name'>Host: {host.name}</span>
                    </span>
                  </button>

                  <label class={css.moodWrap}>
                    <span class={css.srOnly}>Your room status</span>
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
                  class={css.pdReactions}
                  role='group'
                  aria-label='Send floating reaction'
                >
                  {QUICK_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type='button'
                      class={css.rxBtn}
                      data-send-reaction={emoji}
                      aria-label={`Send ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <div class={css.pdRight}>
                  <button
                    type='button'
                    class={css.iconBtn}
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
                    class={css.iconBtn}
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
                    class={css.iconBtn}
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
                class={css.hostStrip}
                id='hg-admin-strip'
              >
                <div class={css.hsLeft}>
                  <span class={css.hsLabel}>Host controls</span>
                  <button
                    type='button'
                    class={`${css.hsBtn} ${css.primary}`}
                    data-action='open-yt-modal'
                  >
                    Change stream
                  </button>
                  <button
                    type='button'
                    class={css.hsBtn}
                    id='hg-admin-intermission-btn'
                    aria-pressed='false'
                  >
                    Intermission
                  </button>
                  <button
                    type='button'
                    class={css.hsBtn}
                    id='hg-admin-emoji-only-btn'
                    aria-pressed='false'
                  >
                    Emoji-only
                  </button>
                  <button
                    type='button'
                    class={css.hsBtn}
                    id='hg-admin-poll-btn'
                  >
                    New poll
                  </button>
                </div>
                <div class={css.hsRight}>
                  <label class={css.hsSelect}>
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
                    class={`${css.hsBtn} ${css.danger}`}
                    id='hg-admin-clear-chat-btn'
                  >
                    Clear chat
                  </button>
                </div>
              </div>

              <section
                class={css.details}
                aria-label='Screening details'
              >
                <div
                  class={css.detailsTabs}
                  role='tablist'
                >
                  <button
                    type='button'
                    class={css.dtab}
                    role='tab'
                    data-stage-tab='overview'
                    data-active='true'
                  >
                    Overview
                  </button>
                  <button
                    type='button'
                    class={css.dtab}
                    role='tab'
                    data-stage-tab='queue'
                  >
                    Up Next
                    <span
                      class={css.tabCount}
                      id='hg-queue-count-badge'
                    >
                      {initialRoom.queue.length}
                    </span>
                  </button>
                  <button
                    type='button'
                    class={css.dtab}
                    role='tab'
                    data-stage-tab='polls'
                  >
                    Polls
                  </button>
                  <button
                    type='button'
                    class={css.dtab}
                    role='tab'
                    data-stage-tab='moments'
                  >
                    Moments
                    <span
                      class={css.tabCount}
                      id='hg-moments-count-badge'
                    >
                      {initialRoom.moments.length}
                    </span>
                  </button>
                </div>

                <div
                  class={css.dpanel}
                  id='hg-stage-panel-overview'
                >
                  <div class={css.overviewGrid}>
                    <div class={css.ovCol}>
                      <h3>About this screening</h3>
                      <p>{initialRoom.desc}</p>
                      <div class={css.ovMeta}>
                        {initialRoom.topics.map((t, i) => (
                          <span key={t}>
                            {i > 0 ? ' · ' : ''}#{t}
                          </span>
                        ))}
                        <span> · YouTube no-cookie</span>
                      </div>
                    </div>
                    <div class={css.ovCol}>
                      <h3>Recent moments</h3>
                      <div class={css.ovMoments}>
                        {initialRoom.moments.slice(0, 3).map((mo) => (
                          <button
                            key={mo.id}
                            type='button'
                            class={css.momentRow}
                            data-jump-sec={String(mo.atSec)}
                          >
                            <span class={css.moTs}>
                              {formatTimestamp(mo.atSec)}
                            </span>
                            <span class={css.moLbl}>{mo.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  class={css.dpanel}
                  id='hg-stage-panel-queue'
                  hidden
                >
                  <form
                    class={css.inlineForm}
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
                      class={css.primaryBtn}
                    >
                      Add to queue
                    </button>
                  </form>
                  <div
                    class={css.queueList}
                    id='hg-queue-list'
                  />
                </div>

                <div
                  class={css.dpanel}
                  id='hg-stage-panel-polls'
                  hidden
                >
                  <div
                    class={css.pollsStack}
                    id='hg-stage-polls-list'
                  />
                </div>

                <div
                  class={css.dpanel}
                  id='hg-stage-panel-moments'
                  hidden
                >
                  <form
                    class={`${css.inlineForm} ${css.note}`}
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
                      class={css.primaryBtn}
                    >
                      Save moment
                    </button>
                  </form>
                  <div
                    class={css.momentsList}
                    id='hg-stage-moments-list'
                  />
                </div>
              </section>
            </div>
          </div>
        </section>

        <aside
          class={css.chatPane}
          id='hg-chat-pane'
          aria-label='Lounge chat and participants'
        >
          <header class={css.chatHead}>
            <div
              class={css.chatTabs}
              role='tablist'
            >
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
                <span
                  class={css.tabCount}
                  id='hg-people-count-badge'
                >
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
              class={`${css.iconBtn} ${css.mobileClose}`}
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
            class={css.chatView}
            id='hg-chat-panel-chat'
          >
            <div
              class={css.pinnedBar}
              id='hg-pinned-msg-bar'
            >
              <div class={css.pbCopy}>
                <span class={css.pbKicker}>Host note</span>
                <p>{initialRoom.pinned}</p>
              </div>
              <button
                type='button'
                class={`${css.iconBtn} ${css.sm}`}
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
                    const ratio = pollTotal > 0 ? opt.votes / pollTotal : 0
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
              {renderInitialMessages(initialRoom)}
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
              >
                ×
              </button>
            </div>

            <form
              class={css.composer}
              id='hg-chat-form'
            >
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
            </form>
          </div>

          <div
            class={css.chatView}
            id='hg-chat-panel-people'
            hidden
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
                <p>No follower counts or history trails — quiet presence only.</p>
              </div>
              <div
                class={css.peopleList}
                id='hg-people-list'
              />
            </div>
          </div>

          <div
            class={css.chatView}
            id='hg-chat-panel-queue'
            hidden
          >
            <div
              class={css.sideQueue}
              id='hg-side-queue-list'
            />
          </div>
        </aside>

        <div
          class={`${css.popover} ${css.emojiPop}`}
          id='hg-emoji-popover'
          hidden
          role='dialog'
          aria-label='Emoji picker'
        >
          <div
            class={css.epCats}
            id='hg-emoji-cats'
          />
          <div
            class={css.epGrid}
            id='hg-emoji-grid'
          />
        </div>

        <div
          class={`${css.popover} ${css.memberPop}`}
          id='hg-member-card-pop'
          hidden
          role='dialog'
          aria-label='Member card'
        />

        <div
          class={`${css.popover} ${css.prefsPop}`}
          id='hg-prefs-popover'
          hidden
          role='dialog'
          aria-label='Preferences and privacy'
        >
          <div class={css.popHead}>
            <strong>Room preferences</strong>
            <span>Local only</span>
          </div>
          <div class={css.popMe}>
            <img
              src={me.avatar}
              alt={me.name}
              referrerPolicy='no-referrer'
              class={css.avatar}
            />
            <div>
              <strong>{me.name}</strong>
              <span>
                {me.handle} · {me.role}
              </span>
            </div>
          </div>
          <label class={css.toggleRow}>
            <span>Show my presence card</span>
            <input
              type='checkbox'
              id='hg-pref-show-card'
              checked
            />
          </label>
          <label class={css.toggleRow}>
            <span>Floating emoji bursts</span>
            <input
              type='checkbox'
              id='hg-pref-bursts'
              checked
            />
          </label>
          <label class={css.toggleRow}>
            <span>Compact chat spacing</span>
            <input
              type='checkbox'
              id='hg-pref-compact-chat'
            />
          </label>
          <label class={css.toggleRow}>
            <span>Auto-veil spoiler messages</span>
            <input
              type='checkbox'
              id='hg-pref-spoilers'
              checked
            />
          </label>
        </div>

        <div
          class={css.modalBackdrop}
          id='hg-yt-link-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-ytm-heading'
        >
          <form
            class={css.modalBox}
            id='hg-yt-link-form'
          >
            <div class={css.modalHead}>
              <h3 id='hg-ytm-heading'>Set screening stream</h3>
              <button
                type='button'
                class={css.iconBtn}
                data-action='close-yt-modal'
                aria-label='Close'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>
            <div class={css.modalBody}>
              <label class={css.field}>
                <span>YouTube watch, live, or share link</span>
                <input
                  id='hg-yt-url-input'
                  type='text'
                  placeholder='https://www.youtube.com/watch?v=…'
                  required
                />
              </label>
              <div
                class={css.ytPreview}
                id='hg-yt-parse-preview'
              >
                Paste any YouTube watch, live, embed, or share URL.
              </div>
              <div >
                <span class={css.fieldSub}>Curated presets</span>
                <div
                  class={css.presets}
                  id='hg-yt-presets'
                />
              </div>
              <label class={css.field}>
                <span>Intermission note</span>
                <input
                  id='hg-yt-note-input'
                  type='text'
                  placeholder='Short note shown when screening pauses'
                />
              </label>
              <label class={css.toggleRow}>
                <span>Use privacy-enhanced youtube-nocookie.com</span>
                <input
                  type='checkbox'
                  id='hg-yt-nocookie-chk'
                  checked
                />
              </label>
            </div>
            <div class={css.modalFoot}>
              <button
                type='button'
                class={css.ghostBtn}
                data-action='close-yt-modal'
              >
                Cancel
              </button>
              <button
                type='submit'
                class={css.primaryBtn}
              >
                Update stream
              </button>
            </div>
          </form>
        </div>

        <div
          class={css.modalBackdrop}
          id='hg-create-room-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-crm-heading'
        >
          <form
            class={css.modalBox}
            id='hg-create-room-form'
          >
            <div class={css.modalHead}>
              <h3 id='hg-crm-heading'>Start a hangout room</h3>
              <button
                type='button'
                class={css.iconBtn}
                data-action='close-create-room'
                aria-label='Close'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>
            <div class={css.modalBody}>
              <label class={css.field}>
                <span>Room name</span>
                <input
                  id='hg-cr-name'
                  type='text'
                  placeholder='e.g. Friday Indie Short Screening'
                  required
                />
              </label>
              <div class={css.grid2}>
                <label class={css.field}>
                  <span>Vibe</span>
                  <select id='hg-cr-vibe'>
                    <option value='Music'>Music</option>
                    <option value='Cinema'>Cinema</option>
                    <option value='Nature'>Nature</option>
                    <option value='Live'>Live</option>
                  </select>
                </label>
                <label class={css.field}>
                  <span>Slow mode</span>
                  <select id='hg-cr-slow'>
                    <option value='0'>Off</option>
                    <option value='10'>10s cooldown</option>
                    <option value='30'>30s cooldown</option>
                  </select>
                </label>
              </div>
              <label class={css.field}>
                <span>YouTube URL</span>
                <input
                  id='hg-cr-yt-url'
                  type='text'
                  placeholder='https://www.youtube.com/watch?v=…'
                  required
                />
              </label>
              <label class={css.field}>
                <span>Description</span>
                <textarea
                  id='hg-cr-desc'
                  rows={2}
                  placeholder='What are we watching or listening to together?'
                />
              </label>
            </div>
            <div class={css.modalFoot}>
              <button
                type='button'
                class={css.ghostBtn}
                data-action='close-create-room'
              >
                Cancel
              </button>
              <button
                type='submit'
                class={css.primaryBtn}
              >
                Open room
              </button>
            </div>
          </form>
        </div>

        <div
          class={css.modalBackdrop}
          id='hg-poll-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-pm-heading'
        >
          <form
            class={`${css.modalBox} ${css.small}`}
            id='hg-poll-form'
          >
            <div class={css.modalHead}>
              <h3 id='hg-pm-heading'>New room poll</h3>
              <button
                type='button'
                class={css.iconBtn}
                data-action='close-poll-modal'
                aria-label='Close'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>
            <div class={css.modalBody}>
              <label class={css.field}>
                <span>Question</span>
                <input
                  id='hg-poll-q'
                  type='text'
                  placeholder='What should we queue next?'
                  required
                />
              </label>
              <label class={css.field}>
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
            <div class={css.modalFoot}>
              <button
                type='button'
                class={css.ghostBtn}
                data-action='close-poll-modal'
              >
                Cancel
              </button>
              <button
                type='submit'
                class={css.primaryBtn}
              >
                Post poll
              </button>
            </div>
          </form>
        </div>

        <div
          class={css.drawerScrim}
          id='hg-scrim'
          hidden
        />

        <div
          class={css.paletteBackdrop}
          id='hg-palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Hangout commands'
        >
          <div class={css.paletteBox}>
            <div class={css.palInputRow}>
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
              class={css.palList}
              id='hg-palette-list'
            />
          </div>
        </div>
      </div>
    </Window>
    </Shell>
  )
}

export default HangoutsView
