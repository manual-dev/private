import { Icon } from '#ui'
import type { HangoutMember } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Overlays({ me }: { me: HangoutMember }) {
  return (
    <>
      <div
        class={`${css.popover} ${css.emojiPop}`}
        id='hg-emoji-popover'
        hidden
        role='dialog'
        aria-label='Emoji picker'
      >
        <div class={css.epCats} id='hg-emoji-cats' />
        <div class={css.epGrid} id='hg-emoji-grid' />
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
            class={parentCss.avatar}
          />
          <div>
            <strong>{me.name}</strong>
            <span>
              {me.handle} · {me.role}
            </span>
          </div>
        </div>
        <label class={parentCss.toggleRow}>
          <span>Show my presence card</span>
          <input type='checkbox' id='hg-pref-show-card' checked />
        </label>
        <label class={parentCss.toggleRow}>
          <span>Floating emoji bursts</span>
          <input type='checkbox' id='hg-pref-bursts' checked />
        </label>
        <label class={parentCss.toggleRow}>
          <span>Compact chat spacing</span>
          <input type='checkbox' id='hg-pref-compact-chat' />
        </label>
        <label class={parentCss.toggleRow}>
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
        <form class={css.modalBox} id='hg-yt-link-form'>
          <div class={css.modalHead}>
            <h3 id='hg-ytm-heading'>Set screening stream</h3>
            <button
              type='button'
              class={parentCss.iconBtn}
              data-action='close-yt-modal'
              aria-label='Close'
            >
              <Icon name='x' size={16} />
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
            <div class={css.ytPreview} id='hg-yt-parse-preview'>
              Paste any YouTube watch, live, embed, or share URL.
            </div>
            <div>
              <span class={css.fieldSub}>Curated presets</span>
              <div class={css.presets} id='hg-yt-presets' />
            </div>
            <label class={css.field}>
              <span>Intermission note</span>
              <input
                id='hg-yt-note-input'
                type='text'
                placeholder='Short note shown when screening pauses'
              />
            </label>
            <label class={parentCss.toggleRow}>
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
              class={parentCss.ghostBtn}
              data-action='close-yt-modal'
            >
              Cancel
            </button>
            <button type='submit' class={parentCss.primaryBtn}>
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
        <form class={css.modalBox} id='hg-create-room-form'>
          <div class={css.modalHead}>
            <h3 id='hg-crm-heading'>Start a hangout room</h3>
            <button
              type='button'
              class={parentCss.iconBtn}
              data-action='close-create-room'
              aria-label='Close'
            >
              <Icon name='x' size={16} />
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
              class={parentCss.ghostBtn}
              data-action='close-create-room'
            >
              Cancel
            </button>
            <button type='submit' class={parentCss.primaryBtn}>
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
        <form class={`${css.modalBox} ${css.small}`} id='hg-poll-form'>
          <div class={css.modalHead}>
            <h3 id='hg-pm-heading'>New room poll</h3>
            <button
              type='button'
              class={parentCss.iconBtn}
              data-action='close-poll-modal'
              aria-label='Close'
            >
              <Icon name='x' size={16} />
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
              class={parentCss.ghostBtn}
              data-action='close-poll-modal'
            >
              Cancel
            </button>
            <button type='submit' class={parentCss.primaryBtn}>
              Post poll
            </button>
          </div>
        </form>
      </div>

      <div class={css.drawerScrim} id='hg-scrim' hidden />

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
            />
            <kbd>ESC</kbd>
          </div>
          <div class={parentCss.palList} id='hg-palette-list' />
        </div>
      </div>
    </>
  )
}
