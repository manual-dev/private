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

export function CreatePollDialog({
  activeRoomId
}: {
  activeRoomId: string
}) {
  return (
    <Dialog
      id='hg-poll-modal'
      labelledBy='hg-pm-heading'
      sm
      onload={browser.setupCreatePollDialog}
    >
      <DialogHeader
        titleId='hg-pm-heading'
        title='New room poll'
      />
      <Form
        action={api.createHangoutPoll}
        class={css.modalForm}
        id='hg-poll-form'
      >
        <DialogBody>
          <input
            type='hidden'
            name='roomId'
            value={activeRoomId}
          />
          <label class={css.field}>
            <span>Question</span>
            <input
              id='hg-poll-q'
              name='question'
              type='text'
              placeholder='What should we queue next?'
              required
            />
          </label>
          <label class={css.field}>
            <span>Options (one per line, 2–4 lines)</span>
            <textarea
              id='hg-poll-opts'
              name='options'
              rows={4}
              placeholder={
                'Rainy Tokyo walk\nSynthwave studio live\nSpace station feed'
              }
              required
            />
          </label>
        </DialogBody>
        <DialogFooter>
          <Button
            type='button'
            ghost
            sm
            onclick={browser.closePollModal}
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
