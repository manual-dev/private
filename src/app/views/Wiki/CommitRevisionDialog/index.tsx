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
    <Dialog
      id='wk-commit-modal'
      labelledBy='wk-commit-heading'
      sm
      onload={browser.setupCommitRevisionDialog}
    >
      <DialogHeader
        titleId='wk-commit-heading'
        title='Save revision'
      />
      <Form
        action={api.saveWikiRevision}
        class={css.modalForm}
        id='wk-commit-form'
        onsubmit={browser.closeModal}
      >
        <DialogBody>
          <input
            type='hidden'
            id='wk-cm-page-id'
            name='pageId'
            value={pageId}
          />
          <input
            type='hidden'
            id='wk-cm-title'
            name='title'
            value={title}
          />
          <input
            type='hidden'
            id='wk-cm-body'
            name='body'
            value={body}
          />
          <label class={css.field}>
            <span>What changed?</span>
            <input
              id='wk-cm-note'
              name='note'
              type='text'
              required
              maxlength={200}
              placeholder='e.g. Updated contrast table and links'
            />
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
            Save snapshot
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}
