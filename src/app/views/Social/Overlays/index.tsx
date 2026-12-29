import { Form, Icon } from '#ui'
import { createSocialModalPost } from './api.ts'
import * as overlaysBrowser from './browser.ts'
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

export function Overlays() {
  return (
    <>
      <dialog
        class={css.composeDialog}
        id='soc-compose-dialog'
        aria-label='Compose note or thread'
        onclick={overlaysBrowser.dismissComposeDialog}
      >
        <Form
          action={createSocialModalPost}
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
              onclick={overlaysBrowser.closeComposeModal}
            >
              Cancel
            </button>
            <strong class={css.modalTitle} id='soc-modal-title'>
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

          <div class={css.modalBody} id='soc-modal-body'>
            <div class={css.threadDrafts} id='soc-thread-drafts'>
              <textarea
                id='soc-modal-text'
                name='text'
                rows={3}
                placeholder='Share a note, observation, or update…'
                aria-label='Note text'
                oninput={overlaysBrowser.syncSubmitState}
              />
            </div>

            <div class={css.quoteDraft} id='soc-quote-draft' hidden>
              <div class={css.quoteDraftHead}>
                <strong id='soc-qd-name' />
                <span class={css.handle} id='soc-qd-handle' />
                <span class={css.dot}>·</span>
                <span class={css.time} id='soc-qd-time' />
                <button
                  type='button'
                  class={css.qdRemove}
                  id='soc-qd-remove'
                  aria-label='Remove quote'
                  onclick={overlaysBrowser.removeQuoteDraft}
                >
                  <Icon name='x' size={13} />
                </button>
              </div>
              <p id='soc-qd-text' />
            </div>

            <div class={css.photoDraft} id='soc-photo-draft' hidden>
              <div class={css.photoDraftImg}>
                <img id='soc-pd-img' alt='' />
                <button
                  type='button'
                  class={css.previewRemove}
                  id='soc-pd-remove'
                  aria-label='Remove photo'
                  onclick={overlaysBrowser.removeDraftPhoto}
                >
                  <Icon name='x' size={13} />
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

            <div class={css.photoDrawer} id='soc-photo-drawer' hidden>
              <div class={css.presets}>
                {COMPOSER_PHOTO_PRESETS.map((preset) => (
                  <button
                    type='button'
                    class={css.presetBtn}
                    data-modal-preset-src={preset.src}
                    data-modal-preset-alt={preset.alt}
                    data-modal-preset-caption={preset.caption}
                    onclick={overlaysBrowser.addPresetPhoto}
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
                  onclick={overlaysBrowser.addPhotoUrl}
                >
                  Attach
                </button>
              </div>
            </div>

            <div class={css.pollBuilder} id='soc-poll-builder' hidden>
              <div class={css.pbHead}>
                <span>Interactive poll</span>
                <button
                  type='button'
                  class={css.filterClear}
                  id='soc-poll-remove'
                  onclick={overlaysBrowser.removePoll}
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
                oninput={overlaysBrowser.syncSubmitState}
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
                class={css.iconBtn}
                id='soc-modal-photo-btn'
                title='Attach photo'
                aria-label='Attach photo'
                onclick={overlaysBrowser.togglePhotoPanel}
              >
                <Icon name='image' size={17} />
              </button>
              <button
                type='button'
                class={css.iconBtn}
                id='soc-modal-poll-btn'
                title='Attach poll'
                aria-label='Attach poll'
                onclick={overlaysBrowser.togglePollPanel}
              >
                <Icon name='chart-bar-horizontal' size={17} />
              </button>
            </div>

            <button
              type='button'
              class={css.addThreadBtn}
              id='soc-add-thread-btn'
              onclick={overlaysBrowser.addThreadNote}
            >
              <Icon name='plus' size={13} />
              <span>Add to thread</span>
            </button>
          </footer>
        </Form>
      </dialog>

      <div
        class={css.altPopover}
        id='soc-alt-popover'
        role='dialog'
        aria-label='Image description'
        hidden
      >
        <div class={css.altPopHead}>
          <strong>Image description</strong>
          <button
            type='button'
            class={css.iconBtn}
            id='soc-alt-pop-close'
            aria-label='Close description'
            onclick={overlaysBrowser.closeAltPopover}
          >
            <Icon name='x' size={14} />
          </button>
        </div>
        <p id='soc-alt-pop-text' />
      </div>

      <dialog
        class={css.lightbox}
        id='soc-lightbox'
        aria-label='Image preview'
        onclick={overlaysBrowser.dismissLightbox}
      >
        <div class={css.lbInner}>
          <div class={css.lbBar}>
            <div class={css.lbCredit}>
              <strong id='soc-lb-author' />
              <span id='soc-lb-meta' />
            </div>
            <div class={css.lbRight}>
              <span class={css.lbCounter} id='soc-lb-counter' />
              <button
                type='button'
                class={css.iconBtn}
                id='soc-lb-close'
                aria-label='Close image preview'
                onclick={overlaysBrowser.closeLightbox}
              >
                <Icon name='x' size={18} />
              </button>
            </div>
          </div>
          <div class={css.lbStage}>
            <button
              type='button'
              class={css.lbNav}
              data-dir='prev'
              id='soc-lb-prev'
              aria-label='Previous photo'
              hidden
              onclick={overlaysBrowser.stepLightbox}
            >
              <Icon name='caret-left' size={18} />
            </button>
            <img id='soc-lb-img' alt='' />
            <button
              type='button'
              class={css.lbNav}
              data-dir='next'
              id='soc-lb-next'
              aria-label='Next photo'
              hidden
              onclick={overlaysBrowser.stepLightbox}
            >
              <Icon name='caret-right' size={18} />
            </button>
          </div>
          <div class={css.lbFoot}>
            <p class={css.lbCaption} id='soc-lb-caption' />
            <p class={css.lbAlt} id='soc-lb-alt' />
          </div>
        </div>
      </dialog>
    </>
  )
}
