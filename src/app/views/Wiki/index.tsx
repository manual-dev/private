import { Icon } from '#ui'
import {
  closeWindowDrawers,
  toggleWindowAside,
  toggleWindowSidebar
} from '../Window/browser.ts'
import {
  onAsideTabClick,
  onCloseCommitClick,
  onCloseNewClick,
  onCommitFormSubmit,
  onCommitModalBackdropClick,
  onCopyLinkClick,
  onDeleteClick,
  onDiffFromChange,
  onDiffModeClick,
  onDiffRestoreClick,
  onDiffToChange,
  onDuplicateClick,
  onEditorBodyInput,
  onEditorPaneClick,
  onEditorRevertClick,
  onEditorSaveRevClick,
  onEditorTitleInput,
  onExportMdClick,
  onExportVaultClick,
  onFontToggleClick,
  onGraphClick,
  onGraphKeydown,
  onGraphOut,
  onGraphOver,
  onGraphScopeClick,
  onInsertLinkClick,
  onMdInsertClick,
  onMdLineClick,
  onMdWrapClick,
  onNewFormSubmit,
  onNewModalBackdropClick,
  onOpenHomeClick,
  onOpenNewPageClick,
  onOpenPaletteClick,
  onPaletteBackdropClick,
  onPaletteInput,
  onPinClick,
  onPrintClick,
  onReadScroll,
  onResetVaultClick,
  onSetViewClick,
  onTreeSearchInput,
  onVerifyClick,
  onWikiChange,
  onWikiClick
} from './browser.ts'
import { Window } from '../Window/index.tsx'
import {
  FOLDERS,
  MEMBERS,
  PAGE_TEMPLATES,
  SEED_PAGES,
  extractExcerpt,
  formatShortDate,
  getHealthStats,
  serializeInitialData
} from './data.ts'

import type { WikiPage, WikiTemplateId } from './data.ts'

export const route = '/wiki'

const STATUS_LABELS: Record<WikiPage['status'], string> = {
  verified: 'Verified',
  stale: 'Needs review',
  draft: 'Draft'
}

export function WikiView() {
  const health = getHealthStats(SEED_PAGES)
  const pinnedPages = SEED_PAGES.filter((p) => p.pinned)
  const stalePages = SEED_PAGES.filter((p) => p.status === 'stale')
  const recentPages = SEED_PAGES.slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5)

  const sidebarHead = (
    <div class='wk-side-head'>
      <span class='wk-side-title'>Wiki</span>
      <span
        class='wk-side-count'
        id='wk-tree-count'
      >
        {SEED_PAGES.length}
      </span>
      <button
        type='button'
        class='wk-icon-btn sm wk-mobile-only'
        onclick={closeWindowDrawers}
        aria-label='Close wiki sidebar'
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const sidebar = (
    <div class='wk-side-body'>
      <button
        type='button'
        class='wk-search-trigger'
        id='wk-open-palette-btn'
        onclick={onOpenPaletteClick}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search wiki…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class='wk-side-top-links'>
        <button
          type='button'
          class='wk-nav-row is-active'
          data-open-home=''
          aria-current='page'
          onclick={onOpenHomeClick}
        >
          <Icon
            name='house'
            size={15}
          />
          <span>Overview</span>
        </button>
        <button
          type='button'
          class='wk-nav-row'
          data-set-view='graph'
          onclick={onSetViewClick}
        >
          <Icon
            name='graph'
            size={15}
          />
          <span>Knowledge graph</span>
        </button>
      </div>

      <div class='wk-side-filter-wrap'>
        <input
          id='wk-tree-search'
          class='wk-tree-filter'
          type='search'
          placeholder='Filter pages…'
          aria-label='Filter wiki pages'
          autoComplete='off'
          oninput={onTreeSearchInput}
        />
      </div>

      <nav
        class='wk-tree'
        id='wk-tree-list'
        aria-label='Wiki spaces'
        onclick={onWikiClick}
      >
        {FOLDERS.map((folder) => {
          const pages = SEED_PAGES.filter((p) => p.folder === folder)
          return (
            <div
              class='wk-folder'
              data-folder={folder}
            >
              <button
                type='button'
                class='wk-folder-btn'
                data-toggle-folder={folder}
                aria-expanded='true'
              >
                <Icon
                  name='caret-down'
                  size={12}
                  class='wk-caret'
                />
                <span>{folder}</span>
                <small>{pages.length}</small>
              </button>
              <div class='wk-folder-items'>
                {pages.map((page) => (
                  <button
                    type='button'
                    class='wk-page-row'
                    data-open-page={page.id}
                  >
                    <Icon
                      name='file-text'
                      size={14}
                      class='wk-page-ic'
                    />
                    <span class='wk-page-name'>{page.title}</span>
                    {page.status !== 'verified' ? (
                      <span
                        class={`wk-flag is-${page.status}`}
                        title={STATUS_LABELS[page.status]}
                      />
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </nav>

      <div class='wk-side-foot'>
        <button
          type='button'
          class='wk-ghost-btn wk-full'
          id='wk-export-vault-btn'
          title='Export backup JSON'
          onclick={onExportVaultClick}
        >
          <Icon
            name='download-simple'
            size={14}
          />
          <span>Export backup JSON</span>
        </button>
      </div>
    </div>
  )

  const topbar = (
    <div class='wk-topbar'>
      <div class='wk-topbar-left'>
        <button
          type='button'
          class='wk-icon-btn wk-mobile-sidebar-btn'
          onclick={toggleWindowSidebar}
          aria-label='Open wiki navigation'
        >
          <Icon
            name='sidebar-simple'
            size={16}
          />
        </button>

        <div
          class='wk-crumb'
          id='wk-crumb'
        >
          <button
            type='button'
            class='wk-crumb-btn'
            data-open-home=''
            onclick={onOpenHomeClick}
          >
            Wiki
          </button>
          <span
            id='wk-crumb-sep-1'
            class='wk-crumb-sep'
            hidden
            aria-hidden='true'
          >
            /
          </span>
          <span
            id='wk-crumb-folder'
            class='wk-crumb-folder'
            hidden
          />
          <span
            id='wk-crumb-sep-2'
            class='wk-crumb-sep'
            aria-hidden='true'
          >
            /
          </span>
          <strong
            id='wk-crumb-title'
            class='wk-crumb-title'
          >
            Overview
          </strong>
        </div>
      </div>

      <div class='wk-topbar-right'>
        <div
          class='wk-mode-tabs'
          id='wk-mode-tabs'
          role='tablist'
          aria-label='Page view'
          hidden
        >
          <button
            type='button'
            class='wk-mode-tab'
            data-set-view='read'
            aria-pressed='true'
            onclick={onSetViewClick}
          >
            Read
          </button>
          <button
            type='button'
            class='wk-mode-tab'
            data-set-view='edit'
            aria-pressed='false'
            onclick={onSetViewClick}
          >
            Edit
          </button>
          <button
            type='button'
            class='wk-mode-tab'
            data-set-view='diff'
            aria-pressed='false'
            onclick={onSetViewClick}
          >
            History
          </button>
          <button
            type='button'
            class='wk-mode-tab'
            data-set-view='graph'
            aria-pressed='false'
            onclick={onSetViewClick}
          >
            Graph
          </button>
        </div>

        <button
          type='button'
          class='wk-icon-btn'
          id='wk-copy-link-btn'
          title='Copy link'
          aria-label='Copy link to page'
          onclick={onCopyLinkClick}
          hidden
        >
          <Icon
            name='link'
            size={15}
          />
        </button>

        <button
          type='button'
          class='wk-icon-btn'
          id='wk-pin-btn'
          aria-pressed='false'
          title='Pin page'
          aria-label='Pin page'
          onclick={onPinClick}
          hidden
        >
          <Icon
            name='push-pin'
            size={15}
          />
        </button>

        <button
          type='button'
          class='wk-icon-btn'
          id='wk-font-toggle-btn'
          title='Toggle serif / sans reading font'
          aria-label='Toggle reading typeface'
          onclick={onFontToggleClick}
          hidden
        >
          <Icon
            name='text-aa'
            size={15}
          />
        </button>

        <button
          type='button'
          class='wk-icon-btn'
          id='wk-export-md-btn'
          title='Download Markdown'
          aria-label='Download Markdown'
          onclick={onExportMdClick}
          hidden
        >
          <Icon
            name='download-simple'
            size={15}
          />
        </button>

        <button
          type='button'
          class='wk-icon-btn wk-mobile-aside-btn'
          onclick={toggleWindowAside}
          aria-label='Toggle page details'
        >
          <Icon
            name='list'
            size={16}
          />
        </button>

        <button
          type='button'
          class='wk-primary-btn wk-top-new-btn'
          id='wk-top-new-btn'
          data-open-new-page=''
          onclick={onOpenNewPageClick}
        >
          <Icon
            name='plus'
            size={14}
          />
          <span class='wk-btn-label'>New page</span>
        </button>
      </div>
    </div>
  )

  const asideHead = (
    <div class='wk-aside-head'>
      <div
        class='wk-aside-tabs'
        id='wk-aside-tabs'
        role='tablist'
        hidden
      >
        <button
          type='button'
          class='wk-aside-tab'
          data-aside-tab='outline'
          aria-pressed='true'
          onclick={onAsideTabClick}
        >
          Outline
        </button>
        <button
          type='button'
          class='wk-aside-tab'
          data-aside-tab='links'
          aria-pressed='false'
          onclick={onAsideTabClick}
        >
          Links
          <span
            class='wk-aside-tab-num'
            id='wk-links-badge'
          >
            0
          </span>
        </button>
      </div>
      <span
        class='wk-aside-static-title'
        id='wk-aside-static-title'
      >
        Activity
      </span>
      <button
        type='button'
        class='wk-icon-btn sm wk-mobile-only'
        onclick={closeWindowDrawers}
        aria-label='Close inspector'
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const aside = (
    <div class='wk-aside-body'>
      <div id='wk-aside-home'>
        <section class='wk-aside-sec'>
          <h3 class='wk-aside-label'>Recently updated</h3>
          <div
            class='wk-aside-list'
            id='wk-aside-recent'
            onclick={onWikiClick}
          >
            {recentPages.map((p) => {
              const author = MEMBERS[p.authorId] ?? MEMBERS.nina
              return (
                <button
                  type='button'
                  class='wk-recent-row'
                  data-open-page={p.id}
                >
                  <strong>{p.title}</strong>
                  <span>
                    {author.name} · {formatShortDate(p.updatedAt)}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section class='wk-aside-sec'>
          <h3 class='wk-aside-label'>Contributors</h3>
          <div class='wk-aside-list'>
            {Object.values(MEMBERS).map((m) => (
              <div class='wk-contrib-row'>
                <img
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={`wk-avatar xs ${m.illus ? 'is-illus' : ''}`}
                />
                <div class='wk-contrib-meta'>
                  <strong>{m.name}</strong>
                  <span>{m.role}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div
        id='wk-aside-doc'
        hidden
      >
        <div id='wk-aside-outline'>
          <section class='wk-aside-sec'>
            <h3 class='wk-aside-label'>On this page</h3>
            <nav
              class='wk-toc'
              id='wk-toc-list'
              aria-label='Table of contents'
              onclick={onWikiClick}
            />
          </section>

          <section
            class='wk-aside-sec'
            id='wk-doc-info'
            onchange={onWikiChange}
          />

          <section class='wk-aside-sec wk-aside-actions'>
            <button
              type='button'
              class='wk-ghost-btn wk-full'
              id='wk-verify-btn'
              onclick={onVerifyClick}
            >
              <Icon
                name='check-circle'
                size={14}
              />
              <span>Mark verified today</span>
            </button>
            <button
              type='button'
              class='wk-ghost-btn wk-full'
              id='wk-duplicate-btn'
              onclick={onDuplicateClick}
            >
              <Icon
                name='copy'
                size={14}
              />
              <span>Duplicate page</span>
            </button>
            <button
              type='button'
              class='wk-ghost-btn wk-full'
              id='wk-print-btn'
              onclick={onPrintClick}
            >
              <Icon
                name='printer'
                size={14}
              />
              <span>Print clean copy</span>
            </button>
            <button
              type='button'
              class='wk-ghost-btn wk-full wk-danger-btn'
              id='wk-delete-btn'
              onclick={onDeleteClick}
              hidden
            >
              <Icon
                name='trash'
                size={14}
              />
              <span>Delete page</span>
            </button>
            <button
              type='button'
              class='wk-ghost-btn wk-full'
              id='wk-reset-vault-btn'
              onclick={onResetVaultClick}
            >
              <Icon
                name='arrow-counter-clockwise'
                size={14}
              />
              <span>Reset local edits</span>
            </button>
          </section>
        </div>

        <div
          id='wk-aside-links'
          onclick={onWikiClick}
          hidden
        />
      </div>
    </div>
  )

  return (
    <div
      class='wiki'
      id='wiki'
      data-view='home'
      data-reader-font='sans'
      data-init={serializeInitialData()}
    >
      <Window
        sidebarHead={sidebarHead}
        sidebar={sidebar}
        topbar={topbar}
        asideHead={asideHead}
        aside={aside}
      >
        {/* OVERVIEW HUB */}
        <div
          class='wk-stage'
          id='wk-view-home'
        >
          <div class='wk-home-inner'>
            <header class='wk-home-head'>
              <h1>Handbook &amp; Wiki</h1>
              <p>
                Shared guides, design standards, and lasting decisions
                — searchable, linked, and verified.
              </p>
              <div
                class='wk-health-strip'
                id='wk-health-strip'
                onclick={onWikiClick}
              >
                <span>
                  <strong>{health.total}</strong> docs
                </span>
                <span aria-hidden='true'>·</span>
                <span class='is-verified'>
                  <strong>{health.verified}</strong> verified
                </span>
                <span aria-hidden='true'>·</span>
                <button
                  type='button'
                  class='wk-health-btn is-stale'
                  data-filter-status='stale'
                >
                  <strong>{health.stale}</strong> needs review
                </button>
                <span aria-hidden='true'>·</span>
                <button
                  type='button'
                  class='wk-health-btn is-draft'
                  data-filter-status='draft'
                >
                  <strong>{health.draft}</strong> draft
                </button>
                <span aria-hidden='true'>·</span>
                <button
                  type='button'
                  class='wk-health-btn'
                  data-set-view='graph'
                >
                  <strong>{health.orphans}</strong> unlinked
                </button>
              </div>
            </header>

            <div
              id='wk-home-content'
              onclick={onWikiClick}
            >
              {stalePages.length > 0 ? (
                <section
                  class='wk-review-box'
                  aria-label='Docs needing review'
                >
                  <div class='wk-review-head'>
                    <Icon
                      name='warning-circle'
                      size={16}
                    />
                    <strong>Needs review</strong>
                    <span>
                      Check accuracy or update before sharing
                    </span>
                  </div>
                  <div class='wk-review-list'>
                    {stalePages.map((p) => (
                      <div class='wk-review-row'>
                        <button
                          type='button'
                          class='wk-review-title'
                          data-open-page={p.id}
                        >
                          {p.title}
                        </button>
                        <span class='wk-review-meta'>
                          {p.folder} · Updated{' '}
                          {formatShortDate(p.updatedAt)}
                        </span>
                        <button
                          type='button'
                          class='wk-text-action'
                          data-quick-verify={p.id}
                        >
                          Mark verified
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <section class='wk-home-sec'>
                <h2 class='wk-home-sec-title'>Pinned guides</h2>
                <div class='wk-pin-grid'>
                  {pinnedPages.map((p) => (
                    <button
                      type='button'
                      class='wk-pin-card'
                      data-open-page={p.id}
                    >
                      <span class='wk-pin-space'>{p.folder}</span>
                      <strong>{p.title}</strong>
                      <p>{extractExcerpt(p.body, 110)}</p>
                      <span class='wk-pin-meta'>
                        {STATUS_LABELS[p.status]} ·{' '}
                        {formatShortDate(p.updatedAt)}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section class='wk-home-sec'>
                <h2 class='wk-home-sec-title'>Spaces</h2>
                <div class='wk-spaces-grid'>
                  {FOLDERS.map((folder) => {
                    const docs = SEED_PAGES.filter(
                      (p) => p.folder === folder
                    )
                    return (
                      <div class='wk-space-col'>
                        <h3>
                          {folder} <small>{docs.length}</small>
                        </h3>
                        <ul>
                          {docs.map((p) => (
                            <li>
                              <button
                                type='button'
                                class='wk-space-link'
                                data-open-page={p.id}
                              >
                                <span>{p.title}</span>
                                <small
                                  class={`wk-status-txt is-${p.status}`}
                                >
                                  {p.status === 'verified'
                                    ? formatShortDate(p.updatedAt)
                                    : STATUS_LABELS[p.status]}
                                </small>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* READER VIEW */}
        <div
          class='wk-stage'
          id='wk-view-read'
          onscroll={onReadScroll}
          hidden
        >
          <article
            class='wk-doc-wrap'
            id='wk-doc-mount'
            onclick={onWikiClick}
            onchange={onWikiChange}
          />
        </div>

        {/* EDITOR VIEW */}
        <div
          class='wk-stage wk-stage-editor'
          id='wk-view-edit'
          hidden
        >
          <div class='wk-ed-bar'>
            <div class='wk-ed-tools'>
              <button
                type='button'
                class='wk-tool-btn'
                data-md-wrap='**'
                title='Bold'
                onclick={onMdWrapClick}
              >
                <strong>B</strong>
              </button>
              <button
                type='button'
                class='wk-tool-btn'
                data-md-wrap='*'
                title='Italic'
                onclick={onMdWrapClick}
              >
                <em>I</em>
              </button>
              <button
                type='button'
                class='wk-tool-btn'
                data-md-line='## '
                title='Heading 2'
                onclick={onMdLineClick}
              >
                H2
              </button>
              <button
                type='button'
                class='wk-tool-btn'
                data-md-wrap='`'
                title='Inline code'
                onclick={onMdWrapClick}
              >
                Code
              </button>
              <button
                type='button'
                class='wk-tool-btn'
                data-md-insert='callout'
                title='Insert callout'
                onclick={onMdInsertClick}
              >
                Callout
              </button>
              <button
                type='button'
                class='wk-tool-btn'
                data-md-insert='check'
                title='Insert checklist'
                onclick={onMdInsertClick}
              >
                Checklist
              </button>
              <button
                type='button'
                class='wk-tool-btn'
                data-md-insert='table'
                title='Insert table'
                onclick={onMdInsertClick}
              >
                Table
              </button>
              <button
                type='button'
                class='wk-tool-btn is-accent'
                id='wk-insert-link-btn'
                title='Insert [[Wiki Link]]'
                onclick={onInsertLinkClick}
              >
                [[Link]]
              </button>
            </div>

            <div
              class='wk-seg'
              role='group'
              aria-label='Editor layout'
            >
              <button
                type='button'
                data-editor-pane='source'
                aria-pressed='false'
                onclick={onEditorPaneClick}
              >
                Write
              </button>
              <button
                type='button'
                data-editor-pane='split'
                aria-pressed='true'
                onclick={onEditorPaneClick}
              >
                Split
              </button>
              <button
                type='button'
                data-editor-pane='preview'
                aria-pressed='false'
                onclick={onEditorPaneClick}
              >
                Preview
              </button>
            </div>
          </div>

          <div
            class='wk-ed-grid'
            id='wk-ed-grid'
            data-pane='split'
          >
            <div class='wk-ed-src'>
              <input
                id='wk-ed-title'
                class='wk-ed-title'
                type='text'
                placeholder='Page title…'
                aria-label='Page title'
                oninput={onEditorTitleInput}
              />
              <textarea
                id='wk-ed-body'
                class='wk-ed-textarea'
                placeholder='Write Markdown here… type [[ to link another page'
                aria-label='Markdown content'
                oninput={onEditorBodyInput}
              />
              <div
                class='wk-suggest'
                id='wk-suggest'
                role='listbox'
                aria-label='Link a page'
                onclick={onWikiClick}
                hidden
              />
            </div>

            <div class='wk-ed-prev'>
              <div class='wk-ed-prev-label'>Preview</div>
              <div class='wk-ed-prev-scroll'>
                <h1
                  class='wk-doc-title'
                  id='wk-ed-prev-title'
                />
                <div
                  class='wk-prose'
                  id='wk-ed-prev-body'
                />
              </div>
            </div>
          </div>

          <footer class='wk-ed-foot'>
            <span
              class='wk-ed-state'
              id='wk-ed-state'
            >
              Saved locally
            </span>
            <span
              class='wk-ed-stats'
              id='wk-ed-stats'
            >
              0 words
            </span>
            <span class='wk-grow' />
            <button
              type='button'
              class='wk-ghost-btn'
              id='wk-ed-revert-btn'
              onclick={onEditorRevertClick}
            >
              Revert
            </button>
            <button
              type='button'
              class='wk-primary-btn'
              id='wk-ed-save-rev-btn'
              onclick={onEditorSaveRevClick}
            >
              Save revision
            </button>
          </footer>
        </div>

        {/* HISTORY / DIFF VIEW */}
        <div
          class='wk-stage wk-stage-diff'
          id='wk-view-diff'
          hidden
        >
          <div class='wk-diff-bar'>
            <div class='wk-diff-pickers'>
              <label>
                <span>From</span>
                <select
                  id='wk-diff-from'
                  aria-label='Compare from revision'
                  onchange={onDiffFromChange}
                />
              </label>
              <span aria-hidden='true'>→</span>
              <label>
                <span>To</span>
                <select
                  id='wk-diff-to'
                  aria-label='Compare to revision'
                  onchange={onDiffToChange}
                />
              </label>
            </div>

            <div class='wk-diff-right'>
              <span
                class='wk-diff-add'
                id='wk-diff-add'
              >
                +0
              </span>
              <span
                class='wk-diff-del'
                id='wk-diff-del'
              >
                −0
              </span>
              <div
                class='wk-seg'
                role='group'
                aria-label='Diff layout'
              >
                <button
                  type='button'
                  data-diff-mode='unified'
                  aria-pressed='true'
                  onclick={onDiffModeClick}
                >
                  Unified
                </button>
                <button
                  type='button'
                  data-diff-mode='side'
                  aria-pressed='false'
                  onclick={onDiffModeClick}
                >
                  Split
                </button>
              </div>
              <button
                type='button'
                class='wk-ghost-btn'
                id='wk-diff-restore-btn'
                onclick={onDiffRestoreClick}
              >
                Restore From
              </button>
            </div>
          </div>

          <div
            class='wk-diff-body'
            id='wk-diff-mount'
          />
        </div>

        {/* KNOWLEDGE GRAPH VIEW */}
        <div
          class='wk-stage wk-stage-graph'
          id='wk-view-graph'
          hidden
        >
          <div class='wk-graph-bar'>
            <div
              class='wk-seg'
              role='group'
              aria-label='Graph scope'
            >
              <button
                type='button'
                data-graph-scope='global'
                aria-pressed='true'
                onclick={onGraphScopeClick}
              >
                All pages
              </button>
              <button
                type='button'
                data-graph-scope='local'
                aria-pressed='false'
                onclick={onGraphScopeClick}
              >
                Connected to current
              </button>
            </div>

            <span
              class='wk-graph-stat'
              id='wk-graph-stat'
            />
            <span class='wk-grow' />
            <div class='wk-graph-legend'>
              <span>
                <i class='is-verified' />
                Verified
              </span>
              <span>
                <i class='is-stale' />
                Needs review
              </span>
              <span>
                <i class='is-orphan' />
                Unlinked
              </span>
            </div>
          </div>

          <div class='wk-graph-stage'>
            <svg
              id='wk-graph-svg'
              class='wk-graph-svg'
              onclick={onGraphClick}
              onkeydown={onGraphKeydown}
              onmouseover={onGraphOver}
              onmouseout={onGraphOut}
              viewBox='0 0 820 520'
              role='img'
              aria-label='Wiki page link graph'
            />
          </div>
        </div>
      </Window>

      {/* NEW PAGE MODAL */}
      <div
        class='wk-modal-scrim'
        id='wk-new-modal'
        onclick={onNewModalBackdropClick}
        hidden
      >
        <form
          class='wk-modal'
          id='wk-new-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-new-heading'
          onsubmit={onNewFormSubmit}
        >
          <header class='wk-modal-head'>
            <h2 id='wk-new-heading'>New wiki page</h2>
            <button
              type='button'
              class='wk-icon-btn sm'
              data-close-new=''
              aria-label='Close dialog'
              onclick={onCloseNewClick}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='wk-modal-body'>
            <label class='wk-field'>
              <span>Title</span>
              <input
                id='wk-np-title'
                type='text'
                required
                placeholder='e.g. API Rate Limit Policy'
              />
            </label>
            <div class='wk-field-2'>
              <label class='wk-field'>
                <span>Space</span>
                <select id='wk-np-folder'>
                  {FOLDERS.map((f) => (
                    <option value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label class='wk-field'>
                <span>Status</span>
                <select id='wk-np-status'>
                  <option value='draft'>Draft</option>
                  <option value='verified'>Verified</option>
                </select>
              </label>
            </div>
            <label class='wk-field'>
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
          <footer class='wk-modal-foot'>
            <button
              type='button'
              class='wk-ghost-btn'
              data-close-new=''
              onclick={onCloseNewClick}
            >
              Cancel
            </button>
            <button
              type='submit'
              class='wk-primary-btn'
            >
              Create &amp; edit
            </button>
          </footer>
        </form>
      </div>

      {/* SAVE REVISION MODAL */}
      <div
        class='wk-modal-scrim'
        id='wk-commit-modal'
        onclick={onCommitModalBackdropClick}
        hidden
      >
        <form
          class='wk-modal wk-modal-sm'
          id='wk-commit-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-commit-heading'
          onsubmit={onCommitFormSubmit}
        >
          <header class='wk-modal-head'>
            <h2 id='wk-commit-heading'>Save revision</h2>
            <button
              type='button'
              class='wk-icon-btn sm'
              data-close-commit=''
              aria-label='Close dialog'
              onclick={onCloseCommitClick}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='wk-modal-body'>
            <label class='wk-field'>
              <span>What changed?</span>
              <input
                id='wk-cm-note'
                type='text'
                required
                placeholder='e.g. Updated contrast table and links'
              />
            </label>
          </div>
          <footer class='wk-modal-foot'>
            <button
              type='button'
              class='wk-ghost-btn'
              data-close-commit=''
              onclick={onCloseCommitClick}
            >
              Cancel
            </button>
            <button
              type='submit'
              class='wk-primary-btn'
            >
              Save snapshot
            </button>
          </footer>
        </form>
      </div>

      {/* COMMAND PALETTE */}
      <div
        class='wk-palette-scrim'
        id='wk-palette'
        onclick={onPaletteBackdropClick}
        hidden
      >
        <div
          class='wk-palette'
          role='dialog'
          aria-modal='true'
          aria-label='Search wiki and commands'
        >
          <div class='wk-pal-input-row'>
            <Icon
              name='magnifying-glass'
              size={16}
            />
            <input
              id='wk-pal-input'
              type='text'
              placeholder='Search pages, headings, or body text…'
              aria-label='Search wiki'
              autoComplete='off'
              oninput={onPaletteInput}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class='wk-pal-list'
            id='wk-pal-list'
            onclick={onWikiClick}
          />
        </div>
      </div>

      <div
        class='wk-toast'
        id='wk-toast'
        role='status'
        aria-live='polite'
        hidden
      />
    </div>
  )
}

export default WikiView
