import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function MediaBar({ hidden }: { hidden: boolean }) {
  return (
    <div
      class={css.subbar}
      id='soc-media-bar'
      hidden={hidden}
    >
      <span>Visual archive</span>
      <div class={css.layoutToggle}>
        <button
          type='button'
          class={css.layoutBtn}
          data-media-view='stream'
          data-active='true'
          aria-pressed='true'
          onclick={browser.selectMediaView}
        >
          <Icon
            name='rows'
            size={13}
          />
          <span>Stream</span>
        </button>
        <button
          type='button'
          class={css.layoutBtn}
          data-media-view='grid'
          data-active='false'
          aria-pressed='false'
          onclick={browser.selectMediaView}
        >
          <Icon
            name='squares-four'
            size={13}
          />
          <span>Grid</span>
        </button>
      </div>
    </div>
  )
}
