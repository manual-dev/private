import { Icon } from '#ui'
import * as browser from '../browser.ts'
import * as overlaysBrowser from './browser.ts'
import { FOLDERS, PAGE_TEMPLATES } from '../data.ts'
import type { WikiTemplateId } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Overlays() {
  return (
    <>
      <div
        class={css.modalScrim}
        id='wk-new-modal'
        onclick={overlaysBrowser.dismissNewPageModal}
        hidden
      >
        <form
          class={css.modal}
          id='wk-new-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-new-heading'
          onsubmit={overlaysBrowser.createPage}
        >
          <header class={css.modalHead}>
            <h2 id='wk-new-heading'>New wiki page</h2>
            <button
              type='button'
              class={`${parentCss.iconBtn} ${parentCss.sm}`}
              data-close-new=''
              aria-label='Close dialog'
              onclick={overlaysBrowser.hideNewPageModal}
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
              class={parentCss.ghostBtn}
              data-close-new=''
              onclick={overlaysBrowser.hideNewPageModal}
            >
              Cancel
            </button>
            <button type='submit' class={parentCss.primaryBtn}>
              Create &amp; edit
            </button>
          </footer>
        </form>
      </div>

      <div
        class={css.modalScrim}
        id='wk-commit-modal'
        onclick={overlaysBrowser.dismissCommitModal}
        hidden
      >
        <form
          class={`${css.modal} ${css.modalSm}`}
          id='wk-commit-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-commit-heading'
          onsubmit={overlaysBrowser.saveRevision}
        >
          <header class={css.modalHead}>
            <h2 id='wk-commit-heading'>Save revision</h2>
            <button
              type='button'
              class={`${parentCss.iconBtn} ${parentCss.sm}`}
              data-close-commit=''
              aria-label='Close dialog'
              onclick={overlaysBrowser.hideCommitModal}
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
              class={parentCss.ghostBtn}
              data-close-commit=''
              onclick={overlaysBrowser.hideCommitModal}
            >
              Cancel
            </button>
            <button type='submit' class={parentCss.primaryBtn}>
              Save snapshot
            </button>
          </footer>
        </form>
      </div>

      <div
        class={css.paletteScrim}
        id='wk-palette'
        onclick={overlaysBrowser.dismissPalette}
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
              oninput={overlaysBrowser.filterPalette}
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
