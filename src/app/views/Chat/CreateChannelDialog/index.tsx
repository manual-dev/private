import { Form, Icon } from '#ui'
import { createChannel } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function CreateChannelDialog() {
  return (
    <div
      class={css.modalScrim}
      id='ch-new-channel-modal'
      hidden
      onload={browser.setupCreateChannelDialog}
    >
      <div
        class={css.modal}
        role='dialog'
        aria-modal='true'
        aria-labelledby='ch-nc-title'
      >
        <header class={css.modalHead}>
          <h3 id='ch-nc-title'>Create channel</h3>
          <button
            type='button'
            class={css.iconBtn}
            data-size='sm'
            data-close-modal='ch-new-channel-modal'
            aria-label='Close dialog'
            onclick={browser.closeModal}
          >
            <Icon name='x' size={14} />
          </button>
        </header>
        <Form action={createChannel} id='ch-nc-form' class={css.modalForm}>
          <label>
            <span>Channel name</span>
            <input
              id='ch-nc-name'
              name='name'
              type='text'
              placeholder='e.g. launch-notes'
              required
            />
          </label>
          <label>
            <span>Topic</span>
            <input
              id='ch-nc-topic'
              name='topic'
              type='text'
              placeholder='What is this channel for?'
            />
          </label>
          <div class={css.modalActions}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-modal='ch-new-channel-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Create channel
            </button>
          </div>
        </Form>
      </div>
    </div>
  )
}
