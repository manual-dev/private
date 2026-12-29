import * as browser from './browser.ts'
import * as css from './style.css'

export function PreviewTabs() {
  return (
    <div
      class={css.compTabs}
      role='tablist'
    >
      <button
        type='button'
        class={css.ctBtn}
        data-comp-mode='write'
        data-active='true'
        onclick={browser.switchMode}
      >
        Write
      </button>
      <button
        type='button'
        class={css.ctBtn}
        data-comp-mode='preview'
        onclick={browser.switchMode}
      >
        Preview
      </button>
    </div>
  )
}

export function PreviewPane() {
  return (
    <div
      class={css.replyPreview}
      id='fr-reply-preview'
      hidden
    />
  )
}
