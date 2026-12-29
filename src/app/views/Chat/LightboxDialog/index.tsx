import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function LightboxDialog() {
  return (
    <div
      class={css.lightbox}
      id='ch-lightbox'
      hidden
      onload={browser.setupLightboxDialog}
    >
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
        <img id='ch-lb-img' alt='' referrerPolicy='no-referrer' hidden />
        <figcaption id='ch-lb-cap' />
      </figure>
    </div>
  )
}
