import { Form, Icon } from '#ui'
import { createWikiPage, saveWikiRevision } from '../api.ts'
import { FOLDERS, PAGE_TEMPLATES } from '../meta.ts'
import * as overlaysBrowser from './browser.ts'
import * as css from './style.css'

import type { WikiPage, WikiTemplateId } from '../types.ts'

export function Overlays({
  pages,
  activePage = null
}: {
  pages: WikiPage[]
  activePage?: WikiPage | null
}) {
  return (
    <>
      <div
        class={css.modalScrim}
        id='wk-new-modal'
        onclick={overlaysBrowser.dismissNewPageModal}
        hidden
      >
        <Form
          action={createWikiPage}
          class={css.modal}
          id='wk-new-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-new-heading'
          onsubmit={overlaysBrowser.closeNewModalAfterSubmit}
        >
          <header class={css.modalHead}>
            <h2 id='wk-new-heading'>New wiki page</h2>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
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
                name='title'
                type='text'
                required
                maxLength={140}
                placeholder='e.g. API Rate Limit Policy'
              />
            </label>
            <div class={css.field2}>
              <label class={css.field}>
                <span>Space</span>
                <select id='wk-np-folder' name='folder'>
                  {FOLDERS.map((f) => (
                    <option value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label class={css.field}>
                <span>Status</span>
                <select id='wk-np-status' name='status'>
                  <option value='draft'>Draft</option>
                  <option value='verified'>Verified</option>
                </select>
              </label>
            </div>
            <label class={css.field}>
              <span>Template</span>
              <select id='wk-np-template' name='template'>
                {(Object.keys(PAGE_TEMPLATES) as WikiTemplateId[]).map(
                  (id) => (
                    <option value={id}>{PAGE_TEMPLATES[id].label}</option>
                  )
                )}
              </select>
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-new=''
              onclick={overlaysBrowser.hideNewPageModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Create &amp; edit
            </button>
          </footer>
        </Form>
      </div>

      <div
        class={css.modalScrim}
        id='wk-commit-modal'
        onclick={overlaysBrowser.dismissCommitModal}
        hidden
      >
        <Form
          action={saveWikiRevision}
          class={css.modal}
          data-size='sm'
          id='wk-commit-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-commit-heading'
          onsubmit={overlaysBrowser.closeCommitModalAfterSubmit}
        >
          <header class={css.modalHead}>
            <h2 id='wk-commit-heading'>Save revision</h2>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              data-close-commit=''
              aria-label='Close dialog'
              onclick={overlaysBrowser.hideCommitModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody}>
            <input
              type='hidden'
              id='wk-cm-page-id'
              name='pageId'
              value={activePage?.id ?? ''}
            />
            <input
              type='hidden'
              id='wk-cm-title'
              name='title'
              value={activePage?.title ?? ''}
            />
            <input
              type='hidden'
              id='wk-cm-body'
              name='body'
              value={activePage?.body ?? ''}
            />
            <label class={css.field}>
              <span>What changed?</span>
              <input
                id='wk-cm-note'
                name='note'
                type='text'
                required
                maxLength={200}
                placeholder='e.g. Updated contrast table and links'
              />
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-commit=''
              onclick={overlaysBrowser.hideCommitModal}
            >
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>
              Save snapshot
            </button>
          </footer>
        </Form>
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
            onclick={overlaysBrowser.handleClick}
          >
            <button
              type='button'
              class={css.palItem}
              data-pal-action='new'
              data-pal-text='new wiki page create'
            >
              <span>Create new page</span>
              <small>Action</small>
            </button>
            <a
              href='/wiki/graph'
              class={css.palItem}
              data-pal-link='true'
              data-pal-text='graph knowledge map links'
            >
              <span>Open link graph</span>
              <small>View</small>
            </a>
            {pages.map((page) => (
              <a
                key={page.id}
                href={`/wiki/page/${encodeURIComponent(page.id)}`}
                class={css.palItem}
                data-pal-link='true'
                data-pal-text={`${page.title} ${page.folder} ${page.status}`.toLowerCase()}
              >
                <span>{page.title}</span>
                <small>{page.folder}</small>
              </a>
            ))}
          </div>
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
