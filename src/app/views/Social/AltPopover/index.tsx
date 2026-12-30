import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function AltPopover() {
  return (
    <div
      class={css.altPopover}
      id='soc-alt-popover'
      role='dialog'
      aria-label='Image description'
      onload={browser.setupAltPopover}
      hidden
    >
      <div class={css.altPopHead}>
        <strong>Image description</strong>
        <button
          type='button'
          class={css.actionIcon}
          id='soc-alt-pop-close'
          aria-label='Close description'
          onclick={browser.closeAltPopover}
        >
          <Icon
            name='x'
            size={14}
          />
        </button>
      </div>
      <p id='soc-alt-pop-text' />
    </div>
  )
}
