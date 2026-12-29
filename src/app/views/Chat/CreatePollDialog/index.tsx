import { Form, Icon } from '#ui'
import { createPoll } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function CreatePollDialog({ convId }: { convId: string }) {
  return (
    <div
      class={css.modalScrim}
      id='ch-poll-modal'
      hidden
      onload={browser.setupCreatePollDialog}
    >
      <div
        class={css.modal}
        role='dialog'
        aria-modal='true'
        aria-labelledby='ch-pm-title'
      >
        <header class={css.modalHead}>
          <h3 id='ch-pm-title'>New team poll</h3>
          <button
            type='button'
            class={css.iconBtn}
            data-size='sm'
            data-close-modal='ch-poll-modal'
            aria-label='Close dialog'
            onclick={browser.closeModal}
          >
            <Icon name='x' size={14} />
          </button>
        </header>
        <Form action={createPoll} id='ch-poll-form' class={css.modalForm}>
          <input type='hidden' name='convId' value={convId} />
          <label>
            <span>Question</span>
            <input
              id='ch-pm-q'
              name='question'
              type='text'
              placeholder='What should we decide?'
              required
            />
          </label>
          <label>
            <span>Options (comma separated)</span>
            <input
              id='ch-pm-opts'
              name='options'
              type='text'
              placeholder='Option A, Option B, Option C'
              required
            />
          </label>
          <div class={css.modalActions}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-modal='ch-poll-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Post poll
            </button>
          </div>
        </Form>
      </div>
    </div>
  )
}
