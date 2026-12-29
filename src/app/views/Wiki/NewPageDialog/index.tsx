import { Form, Icon } from '#ui'

import { createWikiPage } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const FOLDERS = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

const PAGE_TEMPLATES = [
  { id: 'blank', label: 'Blank page' },
  { id: 'guide', label: 'How-to guide' },
  { id: 'rfc', label: 'Decision / Proposal' },
  { id: 'runbook', label: 'Checklist / Runbook' }
] as const

export function NewPageDialog() {
  return (
    <div
      class={css.modalScrim}
      id='wk-new-modal'
      onclick={browser.dismissModal}
      onload={browser.setupNewPageDialog}
      hidden
    >
      <Form
        action={createWikiPage}
        class={css.modal}
        id='wk-new-form'
        role='dialog'
        aria-modal='true'
        aria-labelledby='wk-new-heading'
        onsubmit={browser.closeModal}
      >
        <header class={css.modalHead}>
          <h2 id='wk-new-heading'>New wiki page</h2>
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
          <label class={css.field}>
            <span>Title</span>
            <input
              id='wk-np-title'
              name='title'
              type='text'
              required
              maxLength={140}
              placeholder='e.g. API Rate Limit Policy'
            />
          </label>
          <div class={css.field2}>
            <label class={css.field}>
              <span>Space</span>
              <select id='wk-np-folder' name='folder'>
                {FOLDERS.map((f) => (
                  <option value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label class={css.field}>
              <span>Status</span>
              <select id='wk-np-status' name='status'>
                <option value='draft'>Draft</option>
                <option value='verified'>Verified</option>
              </select>
            </label>
          </div>
          <label class={css.field}>
            <span>Template</span>
            <select id='wk-np-template' name='template'>
              {PAGE_TEMPLATES.map((tpl) => (
                <option value={tpl.id}>{tpl.label}</option>
              ))}
            </select>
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
            Create &amp; edit
          </button>
        </footer>
      </Form>
    </div>
  )
}
