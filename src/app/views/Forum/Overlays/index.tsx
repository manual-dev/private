import { Icon } from '#ui'
import { CHANNELS, REACTION_CHOICES } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Overlays() {
  return (
    <>
      <div
        class={css.popover}
        id='fr-react-popover'
        hidden
        role='menu'
        aria-label='Pick a reaction'
      >
        {REACTION_CHOICES.map((emoji) => (
          <button
            type='button'
            class={css.emojiOpt}
            data-pick-emoji={emoji}
            aria-label={`React with ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>

      <div
        class={css.altPopover}
        id='fr-alt-popover'
        hidden
        role='dialog'
        aria-label='Image description'
      >
        <div class={css.altHead}>
          <span>Image description</span>
          <button
            type='button'
            id='fr-alt-close'
            aria-label='Close description'
          >
            <Icon
              name='x'
              size={13}
            />
          </button>
        </div>
        <p id='fr-alt-text' />
      </div>

      <div
        class={css.modalBackdrop}
        id='fr-new-thread-modal'
        hidden
        role='dialog'
        aria-modal='true'
        aria-labelledby='fr-nt-heading'
      >
        <form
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
                <select id='fr-nt-channel'>
                  {CHANNELS.filter((c) => c.id !== 'all').map((c) => (
                    <option value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>

              <label class={css.ntField}>
                <span>Format</span>
                <select id='fr-nt-kind'>
                  <option value='discussion'>Discussion</option>
                  <option value='question'>Question</option>
                  <option value='rfc'>RFC</option>
                </select>
              </label>
            </div>

            <input
              id='fr-nt-title'
              type='text'
              placeholder='Clear, specific title…'
              required
            />

            <textarea
              id='fr-nt-body'
              rows={5}
              placeholder='Write your post… supports **bold**, `code`, @mentions, and #1496 thread links.'
              required
            />

            <div>
              <button
                type='button'
                class={css.ntAddCode}
                id='fr-nt-add-code'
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
                type='text'
                placeholder='filename.css'
              />
              <textarea
                id='fr-nt-code-body'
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
            >
              Cancel
            </button>
            <button
              type='submit'
              class={parentCss.submitBtn}
            >
              Publish thread
            </button>
          </div>
        </form>
      </div>

      <div
        class={css.drawerScrim}
        id='fr-drawer-scrim'
        hidden
      />

      <div
        class={css.paletteBackdrop}
        id='fr-palette'
        hidden
        role='dialog'
        aria-modal='true'
        aria-label='Command palette'
      >
        <div class={css.paletteBox}>
          <div class={css.palInputRow}>
            <Icon
              name='magnifying-glass'
              size={15}
            />
            <input
              id='fr-palette-input'
              type='text'
              placeholder='Jump to thread, channel, action, or audio…'
              aria-label='Command search'
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class={parentCss.palList}
            id='fr-palette-list'
          />
        </div>
      </div>
    </>
  )
}
