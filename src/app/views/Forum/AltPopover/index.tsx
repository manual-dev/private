import { Icon } from '#ui'

import * as browser from './browser.ts'
import * as css from './style.css'

export function AltPopover() {
  return (
    <div
      class={css.altPopover}
      id='fr-alt-popover'
      hidden
      role='dialog'
      aria-label='Image description'
      onload={browser.setupAltPopover}
    >
      <div class={css.altHead}>
        <span>Image description</span>
        <button
          type='button'
          id='fr-alt-close'
          aria-label='Close description'
          onclick={browser.closeAltPopover}
        >
          <Icon
            name='x'
            size={13}
          />
        </button>
      </div>
      <p id='fr-alt-text' />
    </div>
  )
}
