import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader
} from '#sense'
import { Form } from '#ui'

import * as api from './api.ts'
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
    <Dialog
      id='wk-new-modal'
      labelledBy='wk-new-heading'
      sm
      onload={browser.setupNewPageDialog}
    >
      <DialogHeader
        titleId='wk-new-heading'
        title='New wiki page'
      />
      <Form
        action={api.createWikiPage}
        class={css.modalForm}
        id='wk-new-form'
        onsubmit={browser.closeModal}
      >
        <DialogBody>
          <label class={css.field}>
            <span>Title</span>
            <input
              id='wk-np-title'
              name='title'
              type='text'
              required
              maxlength={140}
              placeholder='e.g. API Rate Limit Policy'
            />
          </label>
          <div class={css.field2}>
            <label class={css.field}>
              <span>Space</span>
              <select
                id='wk-np-folder'
                name='folder'
              >
                {FOLDERS.map((f) => (
                  <option value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label class={css.field}>
              <span>Status</span>
              <select
                id='wk-np-status'
                name='status'
              >
                <option value='draft'>Draft</option>
                <option value='verified'>Verified</option>
              </select>
            </label>
          </div>
          <label class={css.field}>
            <span>Template</span>
            <select
              id='wk-np-template'
              name='template'
            >
              {PAGE_TEMPLATES.map((tpl) => (
                <option value={tpl.id}>{tpl.label}</option>
              ))}
            </select>
          </label>
        </DialogBody>
        <DialogFooter>
          <Button
            type='button'
            ghost
            sm
            onclick={browser.closeModal}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            primary
            sm
          >
            Create &amp; edit
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}
