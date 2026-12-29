import { Form, Icon } from '#ui'
import { createHangoutPoll } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function CreatePollDialog({ activeRoomId }: { activeRoomId: string }) {
  return (
    <div
      class={css.modalBackdrop}
      id='hg-poll-modal'
      hidden
      role='dialog'
      aria-modal='true'
      aria-labelledby='hg-pm-heading'
      onload={browser.setupCreatePollDialog}
    >
      <Form
        action={createHangoutPoll}
        class={css.modalBox}
        id='hg-poll-form'
      >
        <input type='hidden' name='roomId' value={activeRoomId} />
        <div class={css.modalHead}>
          <h3 id='hg-pm-heading'>New room poll</h3>
          <button
            type='button'
            class={css.iconBtn}
            data-action='close-poll-modal'
            aria-label='Close'
            onclick={browser.closePollModal}
          >
            <Icon name='x' size={16} />
          </button>
        </div>
        <div class={css.modalBody}>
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
        </div>
        <div class={css.modalFoot}>
          <button
            type='button'
            class={css.ghostBtn}
            data-action='close-poll-modal'
            onclick={browser.closePollModal}
          >
            Cancel
          </button>
          <button type='submit' class={css.primaryBtn}>
            Post poll
          </button>
        </div>
      </Form>
    </div>
  )
}
