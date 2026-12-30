import { Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const COMPOSER_PHOTO_PRESETS = [
  {
    label: 'Studio light',
    src: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
    alt: 'Sunlit minimalist interior with warm afternoon shadows',
    caption: 'Warm studio afternoon light'
  },
  {
    label: 'Courtyard',
    src: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    alt: 'Modern architectural courtyard framed by clean glass walls',
    caption: 'West wing courtyard at dawn'
  },
  {
    label: 'Desk setup',
    src: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    alt: 'Minimal desk setup with open laptop in diffuse window light',
    caption: 'Field editing setup'
  }
]

export function ComposeDialog() {
  return (
    <dialog
      class={css.composeDialog}
      id='soc-compose-dialog'
      aria-label='Compose note or thread'
      onload={browser.setupComposeDialog}
      onclick={browser.dismissComposeDialog}
    >
      <Form
        action={api.createSocialModalPost}
        class={css.modalForm}
        id='soc-modal-form'
        autocomplete='off'
      >
        <input
          type='hidden'
          id='soc-photo-src-hidden'
          name='photoSrc'
          value=''
        />
        <header class={css.modalBar}>
          <button
            type='button'
            class={css.modalCancel}
            id='soc-modal-close'
            onclick={browser.closeComposeModal}
          >
            Cancel
          </button>
          <strong
            class={css.modalTitle}
            id='soc-modal-title'
          >
            New note
          </strong>
          <button
            type='submit'
            class={css.postSubmit}
            id='soc-modal-submit'
            disabled
          >
            Publish
          </button>
        </header>

        <div
          class={css.modalBody}
          id='soc-modal-body'
        >
          <div
            class={css.threadDrafts}
            id='soc-thread-drafts'
          >
            <textarea
              id='soc-modal-text'
              name='text'
              rows={3}
              placeholder='Share a note, observation, or update…'
              aria-label='Note text'
              oninput={browser.syncSubmitState}
            />
          </div>

          <div
            class={css.quoteDraft}
            id='soc-quote-draft'
            hidden
          >
            <div class={css.quoteDraftHead}>
              <strong id='soc-qd-name' />
              <span
                class={css.handle}
                id='soc-qd-handle'
              />
              <span class={css.dot}>·</span>
              <span
                class={css.time}
                id='soc-qd-time'
              />
              <button
                type='button'
                class={css.qdRemove}
                id='soc-qd-remove'
                aria-label='Remove quote'
                onclick={browser.removeQuoteDraft}
              >
                <Icon
                  name='x'
                  size={13}
                />
              </button>
            </div>
            <p id='soc-qd-text' />
          </div>

          <div
            class={css.photoDraft}
            id='soc-photo-draft'
            hidden
          >
            <div class={css.photoDraftImg}>
              <img
                id='soc-pd-img'
                alt=''
              />
              <button
                type='button'
                class={css.previewRemove}
                id='soc-pd-remove'
                aria-label='Remove photo'
                onclick={browser.removeDraftPhoto}
              >
                <Icon
                  name='x'
                  size={13}
                />
              </button>
            </div>
            <input
              type='text'
              class={css.altInput}
              id='soc-pd-alt'
              name='photoAlt'
              placeholder='Add alt text describing this image…'
              aria-label='Image alt text'
            />
          </div>

          <div
            class={css.photoDrawer}
            id='soc-photo-drawer'
            hidden
          >
            <div class={css.presets}>
              {COMPOSER_PHOTO_PRESETS.map((preset) => (
                <button
                  type='button'
                  class={css.presetBtn}
                  data-modal-preset-src={preset.src}
                  data-modal-preset-alt={preset.alt}
                  data-modal-preset-caption={preset.caption}
                  onclick={browser.addPresetPhoto}
                >
                  <img
                    src={preset.src}
                    alt={preset.alt}
                    loading='lazy'
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
            <div class={css.urlRow}>
              <input
                type='url'
                class={css.altInput}
                id='soc-photo-url'
                placeholder='Or paste an image URL…'
              />
              <button
                type='button'
                class={css.replySubmit}
                id='soc-photo-url-add'
                onclick={browser.addPhotoUrl}
              >
                Attach
              </button>
            </div>
          </div>

          <div
            class={css.pollBuilder}
            id='soc-poll-builder'
            hidden
          >
            <div class={css.pbHead}>
              <span>Interactive poll</span>
              <button
                type='button'
                class={css.filterClear}
                id='soc-poll-remove'
                onclick={browser.removePoll}
              >
                Remove
              </button>
            </div>
            <input
              type='text'
              class={css.altInput}
              id='soc-pb-q'
              name='pollQuestion'
              placeholder='Ask a question…'
              oninput={browser.syncSubmitState}
            />
            <div class={css.pbOpts}>
              <input
                type='text'
                class={css.altInput}
                name='pollOpt1'
                data-pb-opt=''
                placeholder='Option 1'
              />
              <input
                type='text'
                class={css.altInput}
                name='pollOpt2'
                data-pb-opt=''
                placeholder='Option 2'
              />
              <input
                type='text'
                class={css.altInput}
                name='pollOpt3'
                data-pb-opt=''
                placeholder='Option 3 (optional)'
              />
            </div>
          </div>
        </div>

        <footer class={css.modalFoot}>
          <div class={css.composerTools}>
            <button
              type='button'
              class={css.actionIcon}
              id='soc-modal-photo-btn'
              title='Attach photo'
              aria-label='Attach photo'
              onclick={browser.togglePhotoPanel}
            >
              <Icon
                name='image'
                size={17}
              />
            </button>
            <button
              type='button'
              class={css.actionIcon}
              id='soc-modal-poll-btn'
              title='Attach poll'
              aria-label='Attach poll'
              onclick={browser.togglePollPanel}
            >
              <Icon
                name='chart-bar-horizontal'
                size={17}
              />
            </button>
          </div>

          <button
            type='button'
            class={css.addThreadBtn}
            id='soc-add-thread-btn'
            onclick={browser.addThreadNote}
          >
            <Icon
              name='plus'
              size={13}
            />
            <span>Add to thread</span>
          </button>
        </footer>
      </Form>
    </dialog>
  )
}
