import { Form, Icon } from '#ui'
import { createHangoutRoom } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function CreateRoomDialog() {
  return (
    <div
      class={css.modalBackdrop}
      id='hg-create-room-modal'
      hidden
      role='dialog'
      aria-modal='true'
      aria-labelledby='hg-crm-heading'
      onload={browser.setupCreateRoomDialog}
    >
      <Form
        action={createHangoutRoom}
        class={css.modalBox}
        id='hg-create-room-form'
      >
        <div class={css.modalHead}>
          <h3 id='hg-crm-heading'>Start a hangout room</h3>
          <button
            type='button'
            class={css.iconBtn}
            data-action='close-create-room'
            aria-label='Close'
            onclick={browser.closeCreateRoomModal}
          >
            <Icon name='x' size={16} />
          </button>
        </div>
        <div class={css.modalBody}>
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
              <select id='hg-cr-vibe' name='vibe'>
                <option value='Music'>Music</option>
                <option value='Cinema'>Cinema</option>
                <option value='Nature'>Nature</option>
                <option value='Live'>Live</option>
              </select>
            </label>
            <label class={css.field}>
              <span>Slow mode</span>
              <select id='hg-cr-slow' name='slowMode'>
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
        </div>
        <div class={css.modalFoot}>
          <button
            type='button'
            class={css.ghostBtn}
            data-action='close-create-room'
            onclick={browser.closeCreateRoomModal}
          >
            Cancel
          </button>
          <button type='submit' class={css.primaryBtn}>
            Open room
          </button>
        </div>
      </Form>
    </div>
  )
}
