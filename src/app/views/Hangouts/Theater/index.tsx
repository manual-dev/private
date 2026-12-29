import { Form, Icon } from '#ui'
import {
  addHangoutMoment,
  clearHangoutChat,
  setHangoutSlowMode,
  toggleHangoutEmojiOnly,
  toggleHangoutIntermission,
  toggleSavedHangoutRoom,
  updateHangoutMood
} from '../api.ts'
import { PRESENCE_MOODS, QUICK_REACTIONS } from '../constants.ts'
import { buildHangoutsHref } from '../href.ts'
import { openPollModal, openYtModal } from '../Overlays/browser.ts'
import { formatTimestamp } from '../utils.ts'
import * as theaterBrowser from './browser.ts'
import * as css from './style.css'

import type { HangoutsQueryState } from '../href.ts'
import type { HangoutMember, HangoutRoom } from '../types.ts'

interface TheaterProps {
  initialRoom: HangoutRoom
  host: HangoutMember
  meMood: string
  totalViewers: number
  pct: number
  seatAvatars: HangoutMember[]
  saved?: boolean
  query: HangoutsQueryState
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
}: TheaterProps) {
  return (
    <>
      <section
        class={css.theaterFrame}
        id='hg-theater-frame'
        aria-label='Screening player'
        data-yt-id={initialRoom.ytId}
        data-nocookie={initialRoom.nocookie ? 'true' : 'false'}
        data-elapsed-sec={String(initialRoom.elapsedSec)}
      >
        <div class={css.theaterGlow} aria-hidden='true' />
        <div class={css.screenBox} id='hg-screen-box'>
          <div class={css.screenCurtain} id='hg-screen-curtain'>
            <img
              id='hg-curtain-img'
              src={initialRoom.thumb}
              alt={initialRoom.name}
              referrerPolicy='no-referrer'
              class={css.curtainBg}
            />
            <div class={css.curtainScrim} aria-hidden='true' />
            <div class={css.curtainCenter}>
              <p class={css.curtainKicker} id='hg-curtain-kicker'>
                No-cookie screening · {initialRoom.nowPlaying}
              </p>
              <h2 id='hg-curtain-title'>{initialRoom.name}</h2>
              <p class={css.curtainSub} id='hg-curtain-sub'>
                Loads directly from youtube-nocookie.com only when you
                click tune in.
              </p>
              <div class={css.curtainActions}>
                <button
                  type='button'
                  class={css.primaryBtn}
                  data-size='lg'
                  id='hg-tune-in-btn'
                  onclick={theaterBrowser.tuneIn}
                >
                  <Icon name='play' size={15} weight='fill' />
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
              action={toggleHangoutIntermission}
              data={{ roomId: initialRoom.id }}
              class={css.primaryBtn}
              data-admin-only='true'
              id='hg-end-intermission-btn'
            >
              Resume screening
            </button>
          </div>

          <div class={css.embedHost} id='hg-embed-host' hidden />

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
              onclick={theaterBrowser.toggleClockPlay}
            >
              <Icon name='pause' size={13} weight='fill' />
            </button>
            <span class={css.tlTime} id='hg-tl-time'>
              {formatTimestamp(initialRoom.elapsedSec)}
            </span>
            <span>/</span>
            <span id='hg-tl-dur'>
              {formatTimestamp(initialRoom.durationSec)}
            </span>
            <span aria-hidden='true'>·</span>
            <span class={css.tlTrack} id='hg-tl-track'>
              {initialRoom.nowPlaying}
            </span>
          </div>

          <div class={css.tlActions}>
            <button
              type='button'
              class={css.tlBtn}
              id='hg-resync-btn'
              title='Resync with room'
              onclick={theaterBrowser.resyncTimeline}
            >
              <Icon name='arrows-clockwise' size={13} />
              <span>Synced</span>
            </button>
            <button
              action={addHangoutMoment}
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
              <Icon name='flag' size={13} />
              <span>Mark moment</span>
            </button>
            <button
              type='button'
              class={css.tlBtn}
              id='hg-reload-embed-btn'
              hidden
              onclick={theaterBrowser.closeEmbed}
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
          onclick={theaterBrowser.seekByClick}
          onkeydown={theaterBrowser.seekWithKeyboard}
        >
          <div
            class={css.tlFill}
            id='hg-tl-fill'
            style={{ transform: `scaleX(${pct})` }}
          />
          <div class={css.tlMarkers} id='hg-tl-markers'>
            {initialRoom.moments.map((mo) => {
              const pos = Math.min(
                99,
                Math.max(1, (mo.atSec / initialRoom.durationSec) * 100)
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
                  onclick={theaterBrowser.jumpToSec}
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
            href={buildHangoutsHref(initialRoom.id, query, { panel: 'people' })}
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
                <img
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

          <Form action={updateHangoutMood} style='display:contents'>
            <label class={css.moodWrap}>
              <span class={css.srOnly}>Your room status</span>
              <select
                id='hg-my-mood-select'
                name='mood'
                aria-label='Your room status'
                onchange={theaterBrowser.submitMoodForm}
              >
                {PRESENCE_MOODS.map((mood) => (
                  <option key={mood} value={mood} selected={meMood === mood}>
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
              onclick={theaterBrowser.sendReactionBurst}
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
            onclick={theaterBrowser.toggleBursts}
          >
            <Icon name='smiley' size={16} />
          </button>
          <button
            action={toggleSavedHangoutRoom}
            data={{ roomId: initialRoom.id }}
            class={css.iconBtn}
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
            class={css.iconBtn}
            id='hg-copy-invite-btn'
            title='Copy invite link'
            aria-label='Copy invite link'
            onclick={theaterBrowser.copyInviteLink}
          >
            <Icon name='link' size={16} />
          </button>
        </div>
      </section>

      <div class={css.hostStrip} id='hg-admin-strip'>
        <div class={css.hsLeft}>
          <span class={css.hsLabel}>Host controls</span>
          <button
            type='button'
            class={css.hsBtn}
            data-variant='primary'
            data-action='open-yt-modal'
            onclick={openYtModal}
          >
            Change stream
          </button>
          <button
            action={toggleHangoutIntermission}
            data={{ roomId: initialRoom.id }}
            class={css.hsBtn}
            id='hg-admin-intermission-btn'
            aria-pressed={initialRoom.intermission ? 'true' : 'false'}
          >
            Intermission
          </button>
          <button
            action={toggleHangoutEmojiOnly}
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
            onclick={openPollModal}
          >
            New poll
          </button>
        </div>
        <div class={css.hsRight}>
          <Form action={setHangoutSlowMode} style='display:contents'>
            <input type='hidden' name='roomId' value={initialRoom.id} />
            <label class={css.hsSelect}>
              <span>Slow mode</span>
              <select
                id='hg-admin-slow-select'
                name='slowMode'
                aria-label='Chat slow mode'
                onchange={theaterBrowser.submitSlowModeForm}
              >
                <option value='0' selected={initialRoom.slowMode === 0}>
                  Off
                </option>
                <option value='10' selected={initialRoom.slowMode === 10}>
                  10s
                </option>
                <option value='30' selected={initialRoom.slowMode === 30}>
                  30s
                </option>
              </select>
            </label>
          </Form>
          <button
            action={clearHangoutChat}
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
