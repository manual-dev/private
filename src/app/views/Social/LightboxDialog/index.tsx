import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function LightboxDialog() {
  return (
    <dialog
      class={css.lightbox}
      id='soc-lightbox'
      aria-label='Image preview'
      onload={browser.setupLightbox}
      onclick={browser.dismissLightbox}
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
              onclick={browser.closeLightbox}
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
            onclick={browser.stepLightbox}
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
            onclick={browser.stepLightbox}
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
  )
}
