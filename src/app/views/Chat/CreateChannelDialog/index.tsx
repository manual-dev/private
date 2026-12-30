import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  closeDialog
} from '#sense'
import { Form } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function CreateChannelDialog() {
  return (
    <Dialog
      id='ch-new-channel-modal'
      labelledBy='ch-nc-title'
      sm
      onload={browser.setupCreateChannelDialog}
    >
      <DialogHeader
        titleId='ch-nc-title'
        title='Create channel'
      />
      <Form
        action={api.createChannel}
        id='ch-nc-form'
        class={css.modalForm}
      >
        <DialogBody>
          <label class={css.field}>
            <span>Channel name</span>
            <input
              id='ch-nc-name'
              name='name'
              type='text'
              placeholder='e.g. launch-notes'
              required
            />
          </label>
          <label class={css.field}>
            <span>Topic</span>
            <input
              id='ch-nc-topic'
              name='topic'
              type='text'
              placeholder='What is this channel for?'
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
            Create channel
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}

export { closeDialog }
