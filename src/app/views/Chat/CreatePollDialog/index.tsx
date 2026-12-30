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

export function CreatePollDialog({ convId }: { convId: string }) {
  return (
    <Dialog
      id='ch-poll-modal'
      labelledBy='ch-pm-title'
      sm
      onload={browser.setupCreatePollDialog}
    >
      <DialogHeader
        titleId='ch-pm-title'
        title='New team poll'
      />
      <Form
        action={api.createPoll}
        id='ch-poll-form'
        class={css.modalForm}
      >
        <DialogBody>
          <input
            type='hidden'
            name='convId'
            value={convId}
          />
          <label class={css.field}>
            <span>Question</span>
            <input
              id='ch-pm-q'
              name='question'
              type='text'
              placeholder='What should we decide?'
              required
            />
          </label>
          <label class={css.field}>
            <span>Options (comma separated)</span>
            <input
              id='ch-pm-opts'
              name='options'
              type='text'
              placeholder='Option A, Option B, Option C'
              required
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
            Post poll
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}
