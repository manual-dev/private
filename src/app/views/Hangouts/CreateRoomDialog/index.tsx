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

export function CreateRoomDialog() {
  return (
    <Dialog
      id='hg-create-room-modal'
      labelledBy='hg-crm-heading'
      md
      onload={browser.setupCreateRoomDialog}
    >
      <DialogHeader
        titleId='hg-crm-heading'
        title='Start a hangout room'
      />
      <Form
        action={api.createHangoutRoom}
        class={css.modalForm}
        id='hg-create-room-form'
      >
        <DialogBody>
          <label class={css.field}>
            <span>Room name</span>
            <input
              id='hg-cr-name'
              name='name'
              type='text'
              placeholder='e.g. Friday Indie Short Screening'
              required
            />
          </label>
          <div class={css.grid2}>
            <label class={css.field}>
              <span>Vibe</span>
              <select
                id='hg-cr-vibe'
                name='vibe'
              >
                <option value='Music'>Music</option>
                <option value='Cinema'>Cinema</option>
                <option value='Nature'>Nature</option>
                <option value='Live'>Live</option>
              </select>
            </label>
            <label class={css.field}>
              <span>Slow mode</span>
              <select
                id='hg-cr-slow'
                name='slowMode'
              >
                <option value='0'>Off</option>
                <option value='10'>10s cooldown</option>
                <option value='30'>30s cooldown</option>
              </select>
            </label>
          </div>
          <label class={css.field}>
            <span>YouTube URL</span>
            <input
              id='hg-cr-yt-url'
              name='ytUrl'
              type='text'
              placeholder='https://www.youtube.com/watch?v=…'
              required
            />
          </label>
          <label class={css.field}>
            <span>Description</span>
            <textarea
              id='hg-cr-desc'
              name='desc'
              rows={2}
              placeholder='What are we watching or listening to together?'
            />
          </label>
        </DialogBody>
        <DialogFooter>
          <Button
            type='button'
            ghost
            sm
            onclick={browser.closeCreateRoomModal}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            primary
            sm
          >
            Open room
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}
