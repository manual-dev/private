import { Form, Icon } from '#ui'
import {
  createHangoutPoll,
  createHangoutRoom,
  updateHangoutStream
} from '../api.ts'
import { EMOJI_CATS, YT_PRESETS } from '../constants.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { HangoutMember, HangoutRoom } from '../types.ts'

export function Overlays({
  me,
  rooms,
  activeRoomId,
  compact
}: {
  me: HangoutMember
  rooms: HangoutRoom[]
  activeRoomId: string
  compact: boolean
}) {
  const categories = Object.keys(EMOJI_CATS) as Array<keyof typeof EMOJI_CATS>
  const firstCat = categories[0]

  return (
    <div>
      <div
        class={css.popover}
        data-kind='emoji'
        id='hg-emoji-popover'
        hidden
        role='dialog'
        aria-label='Emoji picker'
      >
        <div class={css.epCats} id='hg-emoji-cats'>
          {categories.map((cat) => (
            <button
              key={cat}
              type='button'
              data-emoji-cat={cat}
              data-active={cat === firstCat ? 'true' : 'false'}
              onclick={browser.selectEmojiCategory}
            >
              {cat}
            </button>
          ))}
        </div>
        <div class={css.epGrid} id='hg-emoji-grid'>
          {categories.flatMap((cat) =>
            EMOJI_CATS[cat].map((emoji) => (
              <button
                key={`${cat}-${emoji}`}
                type='button'
                data-emoji-item='true'
                data-emoji-group={cat}
                data-pick-emoji={emoji}
                hidden={cat !== firstCat}
                onclick={browser.pickEmoji}
              >
                {emoji}
              </button>
            ))
          )}
        </div>
      </div>

      <div
        class={css.popover}
        data-kind='member'
        id='hg-member-card-pop'
        hidden
        role='dialog'
        aria-label='Member card'
      />

      <div
        class={css.popover}
        data-kind='prefs'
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
          <input type='checkbox' id='hg-pref-show-card' checked />
        </label>
        <label class={css.toggleRow}>
          <span>Floating emoji bursts</span>
          <input type='checkbox' id='hg-pref-bursts' checked />
        </label>
        <label class={css.toggleRow}>
          <span>Compact chat spacing</span>
          <input
            type='checkbox'
            id='hg-pref-compact-chat'
            checked={compact}
            onchange={browser.toggleCompactPref}
          />
        </label>
        <label class={css.toggleRow}>
          <span>Auto-veil spoiler messages</span>
          <input type='checkbox' id='hg-pref-spoilers' checked />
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
        <Form
          action={updateHangoutStream}
          class={css.modalBox}
          id='hg-yt-link-form'
        >
          <input type='hidden' name='roomId' value={activeRoomId} />
          <div class={css.modalHead}>
            <h3 id='hg-ytm-heading'>Set screening stream</h3>
            <button
              type='button'
              class={css.iconBtn}
              data-action='close-yt-modal'
              data-close-modal='hg-yt-link-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon name='x' size={16} />
            </button>
          </div>
          <div class={css.modalBody}>
            <label class={css.field}>
              <span>YouTube watch, live, or share link</span>
              <input
                id='hg-yt-url-input'
                name='ytUrl'
                type='text'
                placeholder='https://www.youtube.com/watch?v=…'
                required
              />
            </label>
            <div class={css.ytPreview} id='hg-yt-parse-preview'>
              Paste any YouTube watch, live, embed, or share URL.
            </div>
            <div>
              <span class={css.fieldSub}>Curated presets</span>
              <div class={css.presets} id='hg-yt-presets'>
                {YT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type='button'
                    data-preset-url={`https://www.youtube.com/watch?v=${preset.id}`}
                    onclick={browser.pickPreset}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <label class={css.field}>
              <span>Intermission note</span>
              <input
                id='hg-yt-note-input'
                name='intermissionNote'
                type='text'
                placeholder='Short note shown when screening pauses'
              />
            </label>
            <label class={css.toggleRow}>
              <span>Use privacy-enhanced youtube-nocookie.com</span>
              <input
                type='checkbox'
                id='hg-yt-nocookie-chk'
                name='nocookie'
                checked
              />
            </label>
          </div>
          <div class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-action='close-yt-modal'
              data-close-modal='hg-yt-link-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Update stream
            </button>
          </div>
        </Form>
      </div>

      <div
        class={css.modalBackdrop}
        id='hg-create-room-modal'
        hidden
        role='dialog'
        aria-modal='true'
        aria-labelledby='hg-crm-heading'
      >
        <Form
          action={createHangoutRoom}
          class={css.modalBox}
          id='hg-create-room-form'
        >
          <div class={css.modalHead}>
            <h3 id='hg-crm-heading'>Start a hangout room</h3>
            <button
              type='button'
              class={css.iconBtn}
              data-action='close-create-room'
              data-close-modal='hg-create-room-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon name='x' size={16} />
            </button>
          </div>
          <div class={css.modalBody}>
            <label class={css.field}>
              <span>Room name</span>
              <input
                id='hg-cr-name'
                name='name'
                type='text'
                placeholder='e.g. Friday Indie Short Screening'
                required
              />
            </label>
            <div class={css.grid2}>
              <label class={css.field}>
                <span>Vibe</span>
                <select id='hg-cr-vibe' name='vibe'>
                  <option value='Music'>Music</option>
                  <option value='Cinema'>Cinema</option>
                  <option value='Nature'>Nature</option>
                  <option value='Live'>Live</option>
                </select>
              </label>
              <label class={css.field}>
                <span>Slow mode</span>
                <select id='hg-cr-slow' name='slowMode'>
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
                name='ytUrl'
                type='text'
                placeholder='https://www.youtube.com/watch?v=…'
                required
              />
            </label>
            <label class={css.field}>
              <span>Description</span>
              <textarea
                id='hg-cr-desc'
                name='desc'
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
              data-close-modal='hg-create-room-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Open room
            </button>
          </div>
        </Form>
      </div>

      <div
        class={css.modalBackdrop}
        id='hg-poll-modal'
        hidden
        role='dialog'
        aria-modal='true'
        aria-labelledby='hg-pm-heading'
      >
        <Form
          action={createHangoutPoll}
          class={css.modalBox}
          data-size='small'
          id='hg-poll-form'
        >
          <input type='hidden' name='roomId' value={activeRoomId} />
          <div class={css.modalHead}>
            <h3 id='hg-pm-heading'>New room poll</h3>
            <button
              type='button'
              class={css.iconBtn}
              data-action='close-poll-modal'
              data-close-modal='hg-poll-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon name='x' size={16} />
            </button>
          </div>
          <div class={css.modalBody}>
            <label class={css.field}>
              <span>Question</span>
              <input
                id='hg-poll-q'
                name='question'
                type='text'
                placeholder='What should we queue next?'
                required
              />
            </label>
            <label class={css.field}>
              <span>Options (one per line, 2–4 lines)</span>
              <textarea
                id='hg-poll-opts'
                name='options'
                rows={4}
                placeholder={'Rainy Tokyo walk\nSynthwave studio live\nSpace station feed'}
                required
              />
            </label>
          </div>
          <div class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-action='close-poll-modal'
              data-close-modal='hg-poll-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Post poll
            </button>
          </div>
        </Form>
      </div>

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
            <Icon name='magnifying-glass' size={16} />
            <input
              id='hg-palette-input'
              type='text'
              placeholder='Jump to room, layout, dim lights, or mark moment…'
              aria-label='Command search'
              oninput={browser.filterPalette}
            />
            <kbd>ESC</kbd>
          </div>
          <div class={css.palList} id='hg-palette-list'>
            {rooms.map((room) => (
              <a
                key={room.id}
                href={`/hangouts/${encodeURIComponent(room.id)}`}
                class={css.palItem}
                data-pal-item='true'
                onclick={browser.closePalette}
              >
                <span>{room.name}</span>
                <span>{room.vibe}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
