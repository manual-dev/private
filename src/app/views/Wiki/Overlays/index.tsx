import { Icon } from '#ui'
import * as browser from '../browser.ts'
import { FOLDERS, PAGE_TEMPLATES } from '../data.ts'
import type { WikiTemplateId } from '../data.ts'
import * as css from '../style.css'

export function Overlays() {
  return (
    <>
      <div
        class={css.modalScrim}
        id='wk-new-modal'
        onclick={browser.dismissNewPageModal}
        hidden
      >
        <form
          class={css.modal}
          id='wk-new-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-new-heading'
          onsubmit={browser.createPage}
        >
          <header class={css.modalHead}>
            <h2 id='wk-new-heading'>New wiki page</h2>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              data-close-new=''
              aria-label='Close dialog'
              onclick={browser.hideNewPageModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody}>
            <label class={css.field}>
              <span>Title</span>
              <input
                id='wk-np-title'
                type='text'
                required
                placeholder='e.g. API Rate Limit Policy'
              />
            </label>
            <div class={css.field2}>
              <label class={css.field}>
                <span>Space</span>
                <select id='wk-np-folder'>
                  {FOLDERS.map((f) => (
                    <option value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label class={css.field}>
                <span>Status</span>
                <select id='wk-np-status'>
                  <option value='draft'>Draft</option>
                  <option value='verified'>Verified</option>
                </select>
              </label>
            </div>
            <label class={css.field}>
              <span>Template</span>
              <select id='wk-np-template'>
                {(
                  Object.keys(PAGE_TEMPLATES) as WikiTemplateId[]
                ).map((id) => (
                  <option value={id}>
                    {PAGE_TEMPLATES[id].label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-new=''
              onclick={browser.hideNewPageModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Create &amp; edit
            </button>
          </footer>
        </form>
      </div>

      <div
        class={css.modalScrim}
        id='wk-commit-modal'
        onclick={browser.dismissCommitModal}
        hidden
      >
        <form
          class={`${css.modal} ${css.modalSm}`}
          id='wk-commit-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-commit-heading'
          onsubmit={browser.saveRevision}
        >
          <header class={css.modalHead}>
            <h2 id='wk-commit-heading'>Save revision</h2>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              data-close-commit=''
              aria-label='Close dialog'
              onclick={browser.hideCommitModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody}>
            <label class={css.field}>
              <span>What changed?</span>
              <input
                id='wk-cm-note'
                type='text'
                required
                placeholder='e.g. Updated contrast table and links'
              />
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-commit=''
              onclick={browser.hideCommitModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Save snapshot
            </button>
          </footer>
        </form>
      </div>

      <div
        class={css.paletteScrim}
        id='wk-palette'
        onclick={browser.dismissPalette}
        hidden
      >
        <div
          class={css.palette}
          role='dialog'
          aria-modal='true'
          aria-label='Search wiki and commands'
        >
          <div class={css.palInputRow}>
            <Icon name='magnifying-glass' size={16} />
            <input
              id='wk-pal-input'
              type='text'
              placeholder='Search pages, headings, or body text…'
              aria-label='Search wiki'
              autoComplete='off'
              oninput={browser.filterPalette}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class={css.palList}
            id='wk-pal-list'
            onclick={browser.handleClick}
          />
        </div>
      </div>

      <div
        class={css.toast}
        id='wk-toast'
        role='status'
        aria-live='polite'
        hidden
      />
    </>
  )
}
