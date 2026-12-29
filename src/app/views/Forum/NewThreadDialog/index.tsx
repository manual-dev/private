import { Form, Icon } from '#ui'

import { createThread, listWritableForumChannels } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function NewThreadTrigger() {
  return (
    <button
      type='button'
      class={css.newBtn}
      data-action='new-thread'
      title='New thread (N)'
      aria-label='New thread'
      onclick={browser.openNewThreadModal}
    >
      <Icon
        name='plus'
        size={14}
      />
      <span>New thread</span>
    </button>
  )
}

export async function NewThreadDialog() {
  const channels = await listWritableForumChannels()

  return (
    <div
      class={css.modalBackdrop}
      id='fr-new-thread-modal'
      hidden
      role='dialog'
      aria-modal='true'
      aria-labelledby='fr-nt-heading'
      onclick={browser.handleBackdropClick}
      onload={browser.setupNewThreadDialog}
    >
      <Form
        action={createThread}
        class={css.ntBox}
        id='fr-new-thread-form'
      >
        <div class={css.ntHead}>
          <h3 id='fr-nt-heading'>New thread</h3>
          <button
            type='button'
            class={css.ntClose}
            data-action='close-new-thread'
            aria-label='Close modal'
            onclick={browser.closeNewThreadModal}
          >
            <Icon
              name='x'
              size={16}
            />
          </button>
        </div>

        <div class={css.ntBody}>
          <div class={css.ntRow}>
            <label class={css.ntField}>
              <span>Channel</span>
              <select id='fr-nt-channel' name='channel'>
                {channels.map((c) => (
                  <option value={c.id}>{c.label}</option>
                ))}
              </select>
            </label>

            <label class={css.ntField}>
              <span>Format</span>
              <select id='fr-nt-kind' name='kind'>
                <option value='discussion'>Discussion</option>
                <option value='question'>Question</option>
                <option value='rfc'>RFC</option>
              </select>
            </label>
          </div>

          <input
            id='fr-nt-title'
            name='title'
            type='text'
            placeholder='Clear, specific title…'
            required
          />

          <textarea
            id='fr-nt-body'
            name='body'
            rows={5}
            placeholder='Write your post… supports **bold**, `code`, @mentions, and #1496 thread links.'
            required
          />

          <div>
            <button
              type='button'
              class={css.ntAddCode}
              id='fr-nt-add-code'
              onclick={browser.toggleCodeFields}
            >
              <Icon
                name='code'
                size={13}
              />
              Attach code snippet
            </button>
          </div>

          <div
            class={css.ntCodeFields}
            id='fr-nt-code-fields'
            hidden
          >
            <input
              id='fr-nt-code-file'
              name='codeFile'
              type='text'
              placeholder='filename.css'
            />
            <textarea
              id='fr-nt-code-body'
              name='codeBody'
              rows={4}
              placeholder='Paste snippet here…'
            />
          </div>
        </div>

        <div class={css.ntFoot}>
          <button
            type='button'
            class={css.ntCancel}
            data-action='close-new-thread'
            onclick={browser.closeNewThreadModal}
          >
            Cancel
          </button>
          <button
            type='submit'
            class={css.submitBtn}
          >
            Publish thread
          </button>
        </div>
      </Form>
    </div>
  )
}
