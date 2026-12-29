import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function LightboxDialog() {
  return (
    <div
      class={css.modalScrim}
      id='ev-lightbox'
      onclick={browser.dismissModal}
      onload={browser.setupLightboxDialog}
      hidden
    >
      <div class={css.lightboxInner}>
        <button
          type='button'
          class={css.iconBtn}
          aria-label='Close preview'
          onclick={browser.closeModal}
        >
          <Icon name='x' size={18} />
        </button>
        <img
          id='ev-lb-img'
          src=''
          alt=''
          referrerPolicy='no-referrer'
        />
        <p id='ev-lb-cap' />
      </div>
    </div>
  )
}
