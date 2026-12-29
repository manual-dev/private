import { Form, Icon } from '#ui'
import { addReaction, createChannel, createPoll } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const QUICK_EMOJIS = ['☕', '✨', '👍', '🔥', '✅', '👀']
const EMOJI_CATS: Record<string, string[]> = {
  React: ['☕', '✨', '👍', '🔥', '✅', '👀', '❤️', '👏', '🙌', '🚀', '💡', '🎯'],
  Studio: ['🎨', '📐', '🎧', '⌨️', '📝', '📎', '📌', '🗂️', '⚡', '🌙', '☀️', '🔍']
}

export function Overlays({ convId }: { convId: string }) {
  return (
    <div>
      <Form action={addReaction} id='ch-react-form' hidden>
        <input type='hidden' name='messageId' id='ch-react-message-id' value='' />
        <input type='hidden' name='emoji' id='ch-react-emoji' value='' />
      </Form>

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
          <Form
            action={createChannel}
            id='ch-nc-form'
            class={css.modalForm}
          >
            <label>
              <span>Channel name</span>
              <input
                id='ch-nc-name'
                name='name'
                type='text'
                placeholder='e.g. launch-notes'
                required
              />
            </label>
            <label>
              <span>Topic</span>
              <input
                id='ch-nc-topic'
                name='topic'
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
          </Form>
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
          <Form
            action={createPoll}
            id='ch-poll-form'
            class={css.modalForm}
          >
            <input type='hidden' name='convId' value={convId} />
            <label>
              <span>Question</span>
              <input
                id='ch-pm-q'
                name='question'
                type='text'
                placeholder='What should we decide?'
                required
              />
            </label>
            <label>
              <span>Options (comma separated)</span>
              <input
                id='ch-pm-opts'
                name='options'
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
          </Form>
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
    </div>
  )
}
