import { WikiMarkdown } from '../markdown.tsx'
import { countWords, estimateReadMin, SEED_PAGES } from '../data.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { WikiPage } from '../data.ts'

export function Editor({
  page = null,
  allPages = SEED_PAGES,
  visible = false
}: {
  page?: WikiPage | null
  allPages?: WikiPage[]
  visible?: boolean
}) {
  const words = page ? countWords(page.body) : 0
  const readMin = page ? estimateReadMin(page.body) : 1

  return (
    <div
      class={css.stage}
      data-mode='editor'
      id='wk-view-edit'
      hidden={!visible}
    >
      <div class={css.edBar}>
        <div class={css.edTools}>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='**'
            title='Bold'
            onclick={browser.wrapMarkdown}
          >
            <strong>B</strong>
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='*'
            title='Italic'
            onclick={browser.wrapMarkdown}
          >
            <em>I</em>
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-line='## '
            title='Heading 2'
            onclick={browser.prefixMarkdownLine}
          >
            H2
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='`'
            title='Inline code'
            onclick={browser.wrapMarkdown}
          >
            Code
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-insert='callout'
            title='Insert callout'
            onclick={browser.insertMarkdownSnippet}
          >
            Callout
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-insert='check'
            title='Insert checklist'
            onclick={browser.insertMarkdownSnippet}
          >
            Checklist
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-insert='table'
            title='Insert table'
            onclick={browser.insertMarkdownSnippet}
          >
            Table
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-accent='true'
            id='wk-insert-link-btn'
            title='Insert [[Wiki Link]]'
            onclick={browser.insertWikiLink}
          >
            [[Link]]
          </button>
        </div>

        <div class={css.seg} role='group' aria-label='Editor layout'>
          <button
            type='button'
            data-editor-pane='source'
            aria-pressed='false'
            onclick={browser.selectEditorPane}
          >
            Write
          </button>
          <button
            type='button'
            data-editor-pane='split'
            aria-pressed='true'
            onclick={browser.selectEditorPane}
          >
            Split
          </button>
          <button
            type='button'
            data-editor-pane='preview'
            aria-pressed='false'
            onclick={browser.selectEditorPane}
          >
            Preview
          </button>
        </div>
      </div>

      <div class={css.edGrid} id='wk-ed-grid' data-pane='split'>
        <div class={css.edSrc}>
          <input
            id='wk-ed-title'
            type='text'
            value={page?.title ?? ''}
            placeholder='Page title…'
            aria-label='Page title'
            oninput={browser.updateDraftTitle}
          />
          <textarea
            id='wk-ed-body'
            placeholder='Write Markdown here… type [[ to link another page'
            aria-label='Markdown content'
            oninput={browser.updateDraftBody}
          >
            {page?.body ?? ''}
          </textarea>
          <div
            class={css.suggest}
            id='wk-suggest'
            role='listbox'
            aria-label='Link a page'
            onclick={browser.handleSuggestClick}
            hidden
          />
        </div>

        <div class={css.edPrev}>
          <div class={css.edPrevLabel}>Preview</div>
          <div class={css.edPrevScroll}>
            <h1 class={css.docTitle} id='wk-ed-prev-title'>
              {page?.title ?? ''}
            </h1>
            <div class={css.prose} id='wk-ed-prev-body'>
              {page ? <WikiMarkdown markdown={page.body} pages={allPages} /> : null}
            </div>
          </div>
        </div>
      </div>

      <footer class={css.edFoot}>
        <span class={css.edState} id='wk-ed-state'>
          Saved locally
        </span>
        <span class={css.edStats} id='wk-ed-stats'>
          {page
            ? `${words} ${words === 1 ? 'word' : 'words'} · ${readMin} min read`
            : '0 words'}
        </span>
        <span class={css.grow} />
        <button
          type='button'
          class={css.ghostBtn}
          id='wk-ed-revert-btn'
          onclick={browser.revertDraft}
        >
          Revert
        </button>
        <button
          type='button'
          class={css.primaryBtn}
          id='wk-ed-save-rev-btn'
          onclick={browser.showCommitModal}
        >
          Save revision
        </button>
      </footer>
    </div>
  )
}
