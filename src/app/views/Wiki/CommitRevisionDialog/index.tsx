import { Form, Icon } from '#ui'

import { saveWikiRevision } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function CommitRevisionDialog({
  pageId = '',
  title = '',
  body = ''
}: {
  pageId?: string
  title?: string
  body?: string
}) {
  return (
    <div
      class={css.modalScrim}
      id='wk-commit-modal'
      onclick={browser.dismissModal}
      onload={browser.setupCommitRevisionDialog}
      hidden
    >
      <Form
        action={saveWikiRevision}
        class={css.modal}
        id='wk-commit-form'
        role='dialog'
        aria-modal='true'
        aria-labelledby='wk-commit-heading'
        onsubmit={browser.closeModal}
      >
        <header class={css.modalHead}>
          <h2 id='wk-commit-heading'>Save revision</h2>
          <button
            type='button'
            class={css.iconBtn}
            data-size='sm'
            aria-label='Close dialog'
            onclick={browser.closeModal}
          >
            <Icon name='x' size={15} />
          </button>
        </header>
        <div class={css.modalBody}>
          <input type='hidden' id='wk-cm-page-id' name='pageId' value={pageId} />
          <input type='hidden' id='wk-cm-title' name='title' value={title} />
          <input type='hidden' id='wk-cm-body' name='body' value={body} />
          <label class={css.field}>
            <span>What changed?</span>
            <input
              id='wk-cm-note'
              name='note'
              type='text'
              required
              maxLength={200}
              placeholder='e.g. Updated contrast table and links'
            />
          </label>
        </div>
        <footer class={css.modalFoot}>
          <button
            type='button'
            class={css.ghostBtn}
            onclick={browser.closeModal}
          >
            Cancel
          </button>
          <button type='submit' class={css.primaryBtn}>
            Save snapshot
          </button>
        </footer>
      </Form>
    </div>
  )
}
