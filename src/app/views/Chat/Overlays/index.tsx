import { Icon } from '#ui'
import * as browser from './browser.ts'
import { EMOJI_CATS, QUICK_EMOJIS } from './data.ts'
import * as css from './style.css'

export function Overlays() {
  return (
    <div onload={browser.setupOverlays}>
      <div class={css.emojiPop} id='ch-emoji-pop' hidden>
        <div class={css.epQuick}>
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type='button'
              data-pick-emoji={em}
              onclick={browser.pickEmoji}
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
                  onclick={browser.pickEmoji}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div class={css.modalScrim} id='ch-new-channel-modal' hidden>
        <div
          class={css.modal}
          role='dialog'
          aria-modal='true'
          aria-labelledby='ch-nc-title'
        >
          <header class={css.modalHead}>
            <h3 id='ch-nc-title'>Create channel</h3>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              data-close-modal='ch-new-channel-modal'
              aria-label='Close dialog'
              onclick={browser.closeModal}
            >
              <Icon name='x' size={14} />
            </button>
          </header>
          <form
            id='ch-nc-form'
            class={css.modalForm}
            onsubmit={browser.submitNewChannel}
          >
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
                onclick={browser.closeModal}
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

      <div class={css.modalScrim} id='ch-poll-modal' hidden>
        <div
          class={css.modal}
          role='dialog'
          aria-modal='true'
          aria-labelledby='ch-pm-title'
        >
          <header class={css.modalHead}>
            <h3 id='ch-pm-title'>New team poll</h3>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              data-close-modal='ch-poll-modal'
              aria-label='Close dialog'
              onclick={browser.closeModal}
            >
              <Icon name='x' size={14} />
            </button>
          </header>
          <form
            id='ch-poll-form'
            class={css.modalForm}
            onsubmit={browser.submitPoll}
          >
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
                onclick={browser.closeModal}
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

      <div class={css.lightbox} id='ch-lightbox' hidden>
        <button
          type='button'
          class={css.lbClose}
          id='ch-lb-close'
          aria-label='Close image preview'
          onclick={browser.closeLightbox}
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
  )
}
