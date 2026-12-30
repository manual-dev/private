import { Avatar, Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const PRESENCE_MOODS = [
  'Listening',
  'Deep work',
  'Tea break',
  'Watching'
] as const
const QUICK_REACTIONS = [
  '👏',
  '❤️',
  '😂',
  '✨',
  '🔥',
  '🍿',
  '☕',
  '🎧'
]

function formatTimestamp(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

export interface TheaterQuery {
  vibe: string
  q: string
  layout: 'side' | 'below' | 'cinema'
  tab: 'overview' | 'queue' | 'polls' | 'moments'
  panel: 'chat' | 'people' | 'queue'
  lights: 'on' | 'dim'
  admin: boolean
  compact: boolean
}

function buildPeopleHref(
  roomId: string,
  query: TheaterQuery
): string {
  const params = new URLSearchParams()
  if (query.vibe && query.vibe !== 'all') {
    params.set('vibe', query.vibe)
  }
  if (query.q) {
    params.set('q', query.q)
  }
  if (query.layout && query.layout !== 'side') {
    params.set('layout', query.layout)
  }
  if (query.tab && query.tab !== 'overview') {
    params.set('tab', query.tab)
  }
  params.set('panel', 'people')
  if (query.lights === 'dim') {
    params.set('lights', 'dim')
  }
  if (query.admin) {
    params.set('admin', 'true')
  }
  if (query.compact) {
    params.set('compact', 'true')
  }
  return `/hangouts/${encodeURIComponent(roomId)}?${params.toString()}`
}

export function Theater({
  initialRoom,
  host,
  meMood,
  totalViewers,
  pct,
  seatAvatars,
  saved = false,
  query
}: {
  initialRoom: {
    id: string
    name: string
    ytId: string
    nocookie: boolean
    thumb: string
    nowPlaying: string
    durationSec: number
    elapsedSec: number
    intermission: boolean
    intermissionNote: string
    slowMode: number
    emojiOnly: boolean
    moments: Array<{
      id: string
      atSec: number
      label: string
      shared?: boolean
    }>
  }
  host: { name: string }
  meMood: string
  totalViewers: number
  pct: number
  seatAvatars: Array<{ id: string; avatar: string; illus?: boolean }>
  saved?: boolean
  query: TheaterQuery
}) {
  return (
    <>
      <section
        class={css.theaterFrame}
        id='hg-theater-frame'
        aria-label='Screening player'
        data-yt-id={initialRoom.ytId}
        data-nocookie={initialRoom.nocookie ? 'true' : 'false'}
        data-elapsed-sec={String(initialRoom.elapsedSec)}
        onload={browser.setupTheater}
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
                  class={css.actionPrimary}
                  data-size='lg'
                  id='hg-tune-in-btn'
                  onclick={browser.tuneIn}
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
            hidden={!initialRoom.intermission}
          >
            <strong>Intermission</strong>
            <p id='hg-intermission-note'>
              {initialRoom.intermissionNote}
            </p>
            <button
              action={api.toggleHangoutIntermission}
              data={{ roomId: initialRoom.id }}
              class={css.actionPrimary}
              data-admin-only='true'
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
              onclick={browser.toggleClockPlay}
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
            <span>/</span>
            <span id='hg-tl-dur'>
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
              onclick={browser.resyncTimeline}
            >
              <Icon
                name='arrows-clockwise'
                size={13}
              />
              <span>Synced</span>
            </button>
            <button
              action={api.addHangoutMoment}
              data={{
                roomId: initialRoom.id,
                atSec: initialRoom.elapsedSec,
                label: 'Marked moment'
              }}
              class={css.tlBtn}
              data-variant='accent'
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
              onclick={browser.closeEmbed}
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
          onclick={browser.seekByClick}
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
                Math.max(
                  1,
                  (mo.atSec / initialRoom.durationSec) * 100
                )
              )
              return (
                <button
                  key={mo.id}
                  type='button'
                  class={css.tlDot}
                  data-shared={mo.shared ? 'true' : 'false'}
                  style={{ left: `${pos}%` }}
                  data-jump-sec={String(mo.atSec)}
                  title={`${formatTimestamp(mo.atSec)} — ${mo.label}`}
                  aria-label={`Jump to ${formatTimestamp(mo.atSec)}: ${mo.label}`}
                  onclick={browser.jumpToSec}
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
          <a
            href={buildPeopleHref(initialRoom.id, query)}
            class={css.presenceBtn}
            id='hg-stage-viewers-btn'
            title='See who is in the room'
          >
            <div
              class={css.avatarStack}
              data-size='md'
              aria-hidden='true'
            >
              {seatAvatars.map((m) => (
                <Avatar
                  key={m.id}
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  data-illus={m.illus ? 'true' : 'false'}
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
          </a>

          <Form
            action={api.updateHangoutMood}
            style='display:contents'
          >
            <label class={css.moodWrap}>
              <span class={css.srOnly}>Your room status</span>
              <select
                id='hg-my-mood-select'
                name='mood'
                aria-label='Your room status'
                onchange={browser.submitMoodForm}
              >
                {PRESENCE_MOODS.map((mood) => (
                  <option
                    key={mood}
                    value={mood}
                    selected={meMood === mood}
                  >
                    {mood}
                  </option>
                ))}
              </select>
            </label>
          </Form>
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
              onclick={browser.sendReactionBurst}
            >
              {emoji}
            </button>
          ))}
        </div>

        <div class={css.pdRight}>
          <button
            type='button'
            class={css.actionIcon}
            id='hg-toggle-bursts-btn'
            aria-pressed='true'
            title='Toggle floating reactions'
            aria-label='Toggle floating reactions'
            onclick={browser.toggleBursts}
          >
            <Icon
              name='smiley'
              size={16}
            />
          </button>
          <button
            action={api.toggleSavedHangoutRoom}
            data={{ roomId: initialRoom.id }}
            class={css.actionIcon}
            id='hg-save-room-btn'
            aria-pressed={saved ? 'true' : 'false'}
            title='Save room'
            aria-label='Save room'
          >
            <Icon
              name='bookmark-simple'
              weight={saved ? 'fill' : 'regular'}
              size={16}
            />
          </button>
          <button
            type='button'
            class={css.actionIcon}
            id='hg-copy-invite-btn'
            title='Copy invite link'
            aria-label='Copy invite link'
            onclick={browser.copyInviteLink}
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
            class={css.hsBtn}
            data-variant='primary'
            data-action='open-yt-modal'
            onclick={browser.openStreamUrlModal}
          >
            Change stream
          </button>
          <button
            action={api.toggleHangoutIntermission}
            data={{ roomId: initialRoom.id }}
            class={css.hsBtn}
            id='hg-admin-intermission-btn'
            aria-pressed={initialRoom.intermission ? 'true' : 'false'}
          >
            Intermission
          </button>
          <button
            action={api.toggleHangoutEmojiOnly}
            data={{ roomId: initialRoom.id }}
            class={css.hsBtn}
            id='hg-admin-emoji-only-btn'
            aria-pressed={initialRoom.emojiOnly ? 'true' : 'false'}
          >
            Emoji-only
          </button>
          <button
            type='button'
            class={css.hsBtn}
            id='hg-admin-poll-btn'
            onclick={browser.openPollModal}
          >
            New poll
          </button>
        </div>
        <div class={css.hsRight}>
          <Form
            action={api.setHangoutSlowMode}
            style='display:contents'
          >
            <input
              type='hidden'
              name='roomId'
              value={initialRoom.id}
            />
            <label class={css.hsSelect}>
              <span>Slow mode</span>
              <select
                id='hg-admin-slow-select'
                name='slowMode'
                aria-label='Chat slow mode'
                onchange={browser.submitSlowModeForm}
              >
                <option
                  value='0'
                  selected={initialRoom.slowMode === 0}
                >
                  Off
                </option>
                <option
                  value='10'
                  selected={initialRoom.slowMode === 10}
                >
                  10s
                </option>
                <option
                  value='30'
                  selected={initialRoom.slowMode === 30}
                >
                  30s
                </option>
              </select>
            </label>
          </Form>
          <button
            action={api.clearHangoutChat}
            data={{ roomId: initialRoom.id }}
            class={css.hsBtn}
            data-variant='danger'
            id='hg-admin-clear-chat-btn'
          >
            Clear chat
          </button>
        </div>
      </div>
    </>
  )
}
