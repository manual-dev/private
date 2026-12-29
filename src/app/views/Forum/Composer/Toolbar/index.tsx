import { Icon } from '#ui'

import * as browser from './browser.ts'
import * as css from './style.css'

export function ComposerToolbar() {
  return (
    <div class={css.compTools}>
      <button
        type='button'
        class={css.toolBtn}
        data-md-wrap='**'
        title='Bold'
        aria-label='Bold'
        onclick={browser.applyMarkdownTool}
      >
        B
      </button>
      <button
        type='button'
        class={css.toolBtn}
        data-variant='italic'
        data-md-wrap='*'
        title='Italic'
        aria-label='Italic'
        onclick={browser.applyMarkdownTool}
      >
        I
      </button>
      <button
        type='button'
        class={css.toolBtn}
        data-md-wrap='`'
        title='Inline code'
        aria-label='Inline code'
        onclick={browser.applyMarkdownTool}
      >
        <Icon
          name='code'
          size={13}
        />
      </button>
      <button
        type='button'
        class={css.toolBtn}
        data-md-prefix='> '
        title='Blockquote'
        aria-label='Blockquote'
        onclick={browser.applyMarkdownTool}
      >
        <Icon
          name='quotes'
          size={13}
        />
      </button>
    </div>
  )
}
