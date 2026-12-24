import { Window } from '../Window/index.tsx'

export const route = '/wiki'

export function WikiView() {
  return (
    <Window>
      <div
        class='wiki'
        id='wiki'
        data-view='read'
        data-editor-pane='split'
        data-reader-font='sans'
        data-reader-size='md'
        data-reader-width='normal'
        data-zen='false'
      >
        <aside
          class='tree-pane'
          id='wk-tree-pane'
          aria-label='Wiki pages'
        >
          <header class='tree-head'>
            <div class='tree-title'>
              <span
                class='tt-dot'
                aria-hidden='true'
              />
              <strong>Handbook</strong>
            </div>
            <span
              class='tree-count'
              id='wk-tree-count'
            >
              10
            </span>
            <button
              type='button'
              class='close-tree-btn'
              id='wk-close-tree-btn'
              aria-label='Close pages drawer'
            >
              ×
            </button>
          </header>

          <div class='tree-search-wrap'>
            <div class='tree-search'>
              <svg
                width='13'
                height='13'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='1.9'
                stroke-linecap='round'
                aria-hidden='true'
              >
                <circle
                  cx='11'
                  cy='11'
                  r='7.5'
                />
                <path d='m20.5 20.5-4.1-4.1' />
              </svg>
              <input
                id='wk-tree-search-input'
                type='search'
                placeholder='Filter pages…'
                aria-label='Filter wiki pages'
              />
            </div>
          </div>

          <nav
            class='tree-scroll'
            id='wk-tree-list'
            aria-label='Page directory'
          />

          <footer class='tree-foot'>
            <button
              type='button'
              class='tf-btn primary'
              data-action='new-page'
            >
              <svg
                width='13'
                height='13'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='2.2'
                stroke-linecap='round'
                aria-hidden='true'
              >
                <path d='M12 5v14M5 12h14' />
              </svg>
              <span>New page</span>
            </button>
            <button
              type='button'
              class='tf-btn'
              id='wk-export-vault-btn'
              title='Export entire Wiki vault as JSON'
            >
              <svg
                width='13'
                height='13'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='1.9'
                stroke-linecap='round'
                stroke-linejoin='round'
                aria-hidden='true'
              >
                <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
                <polyline points='7 10 12 15 17 10' />
                <line
                  x1='12'
                  y1='15'
                  x2='12'
                  y2='3'
                />
              </svg>
              <span>Vault</span>
            </button>
          </footer>
        </aside>

        <section
          class='main-stage'
          aria-label='Wiki document stage'
        >
          <header class='stage-bar'>
            <div class='sb-left'>
              <button
                type='button'
                class='sb-icon mobile-tree-btn'
                data-action='open-tree'
                aria-label='Open page tree'
              >
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <path d='M3 6h18M3 12h12M3 18h18' />
                </svg>
              </button>

              <div
                class='breadcrumbs'
                id='wk-breadcrumbs'
              >
                <span
                  class='bc-folder'
                  id='wk-bc-folder'
                >
                  Start Here
                </span>
                <span
                  class='bc-sep'
                  aria-hidden='true'
                >
                  /
                </span>
                <span
                  class='bc-title'
                  id='wk-bc-title'
                >
                  Welcome to Tempo Handbook
                </span>
              </div>

              <span
                class='status-pill'
                id='wk-stage-status-pill'
                data-status='verified'
              >
                Verified
              </span>
            </div>

            <div class='sb-right'>
              <div
                class='mode-tabs'
                id='wk-mode-tabs'
                role='tablist'
                aria-label='Document mode'
              >
                <span
                  class='tab-glider'
                  id='wk-mode-glider'
                  aria-hidden='true'
                />
                <button
                  type='button'
                  class='mt-btn'
                  data-set-view='read'
                  data-active='true'
                >
                  Read
                </button>
                <button
                  type='button'
                  class='mt-btn'
                  data-set-view='edit'
                >
                  Edit
                </button>
                <button
                  type='button'
                  class='mt-btn'
                  data-set-view='diff'
                >
                  Diff
                </button>
                <button
                  type='button'
                  class='mt-btn'
                  data-set-view='graph'
                >
                  Graph
                </button>
              </div>

              <button
                type='button'
                class='aa-btn'
                id='wk-type-trigger'
                aria-expanded='false'
                aria-controls='wk-type-popover'
                title='Typography (A)'
                aria-label='Reading typography'
              >
                Aa
              </button>

              <button
                type='button'
                class='sb-icon'
                id='wk-export-md-btn'
                title='Download Markdown (.md)'
                aria-label='Download Markdown'
              >
                <svg
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
                  <polyline points='7 10 12 15 17 10' />
                  <line
                    x1='12'
                    y1='15'
                    x2='12'
                    y2='3'
                  />
                </svg>
              </button>

              <button
                type='button'
                class='sb-icon zen-desktop'
                id='wk-zen-btn'
                aria-pressed='false'
                title='Focus mode (F)'
                aria-label='Toggle focus mode'
              >
                <svg
                  class='ic-expand'
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <rect
                    x='3'
                    y='3'
                    width='18'
                    height='18'
                    rx='3'
                  />
                  <path d='M15 3v18' />
                </svg>
                <svg
                  class='ic-collapse'
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <rect
                    x='3'
                    y='3'
                    width='18'
                    height='18'
                    rx='3'
                  />
                  <path d='M15 3v18M10 9l-3 3 3 3' />
                </svg>
              </button>

              <button
                type='button'
                class='sb-icon mobile-ctx-btn'
                data-action='open-ctx'
                aria-label='Outline and backlinks'
              >
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <path d='M4 6h16M4 12h10M4 18h14' />
                </svg>
              </button>
            </div>
          </header>

          <div
            class='stage-view'
            id='wk-view-read'
          >
            <div
              class='stage-scroll'
              id='wk-read-scroll'
            >
              <article
                class='doc-column'
                id='wk-doc-column'
              >
                <div
                  class='stale-banner'
                  id='wk-stale-banner'
                  hidden
                >
                  <div>
                    <strong id='wk-stale-title'>Needs review</strong>
                    <span id='wk-stale-sub'>
                      Last verified over 90 days ago. Confirm it is still
                      accurate or edit it.
                    </span>
                  </div>
                  <div class='sb-actions'>
                    <button
                      type='button'
                      class='mini-pill-btn'
                      id='wk-banner-verify-btn'
                    >
                      Mark verified
                    </button>
                    <button
                      type='button'
                      class='ghost-mini-btn'
                      data-set-view='edit'
                    >
                      Edit
                    </button>
                  </div>
                </div>

                <figure
                  class='doc-banner'
                  id='wk-doc-banner'
                  hidden
                >
                  <img
                    id='wk-doc-banner-img'
                    src=''
                    alt=''
                  />
                </figure>

                <header class='doc-header'>
                  <div class='doc-kicker-row'>
                    <span
                      class='doc-icon-badge'
                      id='wk-doc-icon'
                    >
                      H
                    </span>
                    <span
                      class='doc-folder-tag'
                      id='wk-doc-folder-tag'
                    >
                      Start Here
                    </span>
                    <button
                      type='button'
                      class='doc-pin-btn'
                      id='wk-doc-pin-btn'
                      aria-pressed='false'
                      title='Pin to top'
                    >
                      Pin
                    </button>
                  </div>
                  <h1 id='wk-doc-title'>Welcome to Tempo Handbook</h1>
                  <div
                    class='doc-meta-row'
                    id='wk-doc-meta-row'
                  />
                </header>

                <div
                  class='md-body'
                  id='wk-doc-body'
                />

                <section class='doc-feedback'>
                  <div class='df-left'>
                    <strong>Was this page clear and up to date?</strong>
                    <span id='wk-df-status'>
                      Local feedback stays respectful and private.
                    </span>
                  </div>
                  <div class='df-btns'>
                    <button
                      type='button'
                      class='df-btn'
                      id='wk-fb-helpful-btn'
                      aria-pressed='false'
                    >
                      Helpful
                    </button>
                    <button
                      type='button'
                      class='df-btn warn'
                      id='wk-fb-stale-btn'
                      aria-pressed='false'
                    >
                      Flag outdated
                    </button>
                  </div>
                </section>

                <section
                  class='doc-backlinks-foot'
                  id='wk-doc-backlinks-foot'
                />

                <nav
                  class='doc-pager'
                  aria-label='Adjacent pages'
                >
                  <button
                    type='button'
                    class='dp-card'
                    id='wk-prev-page-btn'
                  >
                    <span>← Previous</span>
                    <strong id='wk-prev-page-title'>—</strong>
                  </button>
                  <button
                    type='button'
                    class='dp-card next'
                    id='wk-next-page-btn'
                  >
                    <span>Next →</span>
                    <strong id='wk-next-page-title'>—</strong>
                  </button>
                </nav>
              </article>
            </div>
          </div>

          <div
            class='stage-view'
            id='wk-view-edit'
            hidden
          >
            <div class='editor-toolbar'>
              <div class='et-group'>
                <button
                  type='button'
                  class='et-btn'
                  data-md-wrap='**'
                  title='Bold'
                >
                  B
                </button>
                <button
                  type='button'
                  class='et-btn italic'
                  data-md-wrap='*'
                  title='Italic'
                >
                  I
                </button>
                <button
                  type='button'
                  class='et-btn'
                  data-md-line='## '
                  title='Heading 2'
                >
                  H2
                </button>
                <button
                  type='button'
                  class='et-btn'
                  data-md-wrap='`'
                  title='Inline code'
                >
                  &lt;/&gt;
                </button>
                <button
                  type='button'
                  class='et-btn'
                  data-md-insert='callout'
                  title='Insert callout'
                >
                  Callout
                </button>
                <button
                  type='button'
                  class='et-btn'
                  data-md-insert='check'
                  title='Insert checklist'
                >
                  Check
                </button>
                <button
                  type='button'
                  class='et-btn'
                  data-md-insert='table'
                  title='Insert table'
                >
                  Table
                </button>
                <button
                  type='button'
                  class='et-btn accent'
                  id='wk-insert-link-btn'
                  title='Insert [[Wiki Link]]'
                >
                  [[Link]]
                </button>
              </div>

              <div class='et-right'>
                <div
                  class='pane-seg'
                  role='group'
                  aria-label='Editor layout'
                >
                  <button
                    type='button'
                    data-editor-pane='source'
                  >
                    Source
                  </button>
                  <button
                    type='button'
                    data-editor-pane='split'
                    data-active='true'
                  >
                    Split
                  </button>
                  <button
                    type='button'
                    data-editor-pane='preview'
                  >
                    Preview
                  </button>
                </div>
              </div>
            </div>

            <div class='editor-split'>
              <div class='ed-source-col'>
                <input
                  id='wk-ed-title-input'
                  class='ed-title-input'
                  type='text'
                  placeholder='Page title…'
                  aria-label='Page title'
                />
                <textarea
                  id='wk-ed-textarea'
                  class='ed-textarea'
                  placeholder='Write Markdown here… type [[ to link another page'
                  aria-label='Markdown source'
                />
                <div
                  class='wiki-suggest'
                  id='wk-wiki-suggest'
                  hidden
                  role='listbox'
                  aria-label='Link a page'
                />
              </div>

              <div class='ed-preview-col'>
                <div class='ed-preview-label'>Live preview</div>
                <div class='ed-preview-scroll'>
                  <h1
                    class='ed-prev-title'
                    id='wk-ed-prev-title'
                  />
                  <div
                    class='md-body'
                    id='wk-ed-preview-body'
                  />
                </div>
              </div>
            </div>

            <footer class='editor-statusbar'>
              <span
                class='ed-save-state'
                id='wk-ed-save-state'
              >
                Synced locally
              </span>
              <span
                class='ed-stats'
                id='wk-ed-stats'
              >
                0 words
              </span>
              <span class='ed-spacer' />
              <button
                type='button'
                class='ghost-mini-btn'
                id='wk-ed-revert-btn'
              >
                Revert
              </button>
              <button
                type='button'
                class='primary-pill'
                id='wk-ed-commit-btn'
              >
                Save revision
              </button>
            </footer>
          </div>

          <div
            class='stage-view'
            id='wk-view-diff'
            hidden
          >
            <div class='diff-toolbar'>
              <div class='dt-pickers'>
                <label class='dt-lbl'>
                  <span>From</span>
                  <select
                    id='wk-diff-from-select'
                    aria-label='Compare from revision'
                  />
                </label>
                <span
                  class='dt-arrow'
                  aria-hidden='true'
                >
                  →
                </span>
                <label class='dt-lbl'>
                  <span>To</span>
                  <select
                    id='wk-diff-to-select'
                    aria-label='Compare to revision'
                  />
                </label>
              </div>

              <div class='dt-right'>
                <span
                  class='diff-stat-add'
                  id='wk-diff-stat-add'
                >
                  +0
                </span>
                <span
                  class='diff-stat-del'
                  id='wk-diff-stat-del'
                >
                  −0
                </span>
                <div class='pane-seg'>
                  <button
                    type='button'
                    data-diff-mode='unified'
                    data-active='true'
                  >
                    Unified
                  </button>
                  <button
                    type='button'
                    data-diff-mode='side'
                  >
                    Side by side
                  </button>
                </div>
                <button
                  type='button'
                  class='mini-pill-btn'
                  id='wk-diff-restore-btn'
                >
                  Restore From
                </button>
              </div>
            </div>

            <div
              class='diff-rev-meta'
              id='wk-diff-rev-meta'
            />

            <div
              class='stage-scroll diff-scroll'
              id='wk-diff-output'
            />
          </div>

          <div
            class='stage-view'
            id='wk-view-graph'
            hidden
          >
            <div class='graph-toolbar'>
              <div class='pane-seg'>
                <button
                  type='button'
                  data-graph-scope='global'
                  data-active='true'
                >
                  Global graph
                </button>
                <button
                  type='button'
                  data-graph-scope='local'
                >
                  Local (1-hop)
                </button>
              </div>
              <div
                class='graph-legend'
                id='wk-graph-legend'
              />
              <span
                class='graph-stat'
                id='wk-graph-stat'
              >
                0 nodes · 0 links
              </span>
              <button
                type='button'
                class='ghost-mini-btn'
                id='wk-graph-reheat-btn'
              >
                Re-center
              </button>
            </div>

            <div
              class='graph-stage'
              id='wk-graph-stage'
            >
              <svg
                id='wk-graph-svg'
                class='graph-svg'
                aria-label='Wiki link knowledge graph'
              />
              <div
                class='graph-hud'
                id='wk-graph-hud'
                hidden
              />
              <div
                class='graph-fallback'
                id='wk-graph-fallback'
                hidden
              >
                <strong>Interactive graph loading…</strong>
                <span>
                  All [[wiki links]] and backlinks remain active in the
                  Links panel.
                </span>
              </div>
            </div>
          </div>
        </section>

        <aside
          class='context-pane'
          id='wk-context-pane'
          aria-label='Document companion'
        >
          <header class='ctx-head'>
            <div
              class='ctx-tabs'
              role='tablist'
            >
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='outline'
                data-active='true'
              >
                Outline
              </button>
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='links'
              >
                Links{' '}
                <span
                  class='tab-badge'
                  id='wk-links-count-badge'
                >
                  0
                </span>
              </button>
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='notes'
              >
                Notes
              </button>
            </div>
            <button
              type='button'
              class='close-ctx-btn'
              id='wk-close-ctx-btn'
              aria-label='Close panel'
            >
              ×
            </button>
          </header>

          <div class='ctx-scroll'>
            <div
              class='ctx-subview'
              id='wk-ctx-panel-outline'
            >
              <div class='ctx-card'>
                <div class='ctx-label'>On this page</div>
                <nav
                  class='toc-list'
                  id='wk-toc-list'
                  aria-label='Table of contents'
                />
              </div>

              <div
                class='ctx-card'
                id='wk-meta-card'
              />

              <div class='ctx-actions-stack'>
                <button
                  type='button'
                  class='ghost-block-btn'
                  id='wk-ctx-verify-btn'
                >
                  Mark verified today
                </button>
                <button
                  type='button'
                  class='ghost-block-btn'
                  id='wk-ctx-print-btn'
                >
                  Print clean copy
                </button>
                <button
                  type='button'
                  class='ghost-block-btn danger'
                  id='wk-ctx-delete-btn'
                  hidden
                >
                  Delete custom page
                </button>
                <button
                  type='button'
                  class='ghost-block-btn'
                  id='wk-reset-vault-btn'
                >
                  Reset local edits
                </button>
              </div>
            </div>

            <div
              class='ctx-subview'
              id='wk-ctx-panel-links'
              hidden
            />

            <div
              class='ctx-subview'
              id='wk-ctx-panel-notes'
              hidden
            >
              <p class='priv-hint'>
                Private margin notes stay strictly in your browser. Nobody
                else sees them.
              </p>
              <form
                class='note-form'
                id='wk-private-note-form'
              >
                <textarea
                  id='wk-private-note-input'
                  rows={3}
                  placeholder='Jot a private thought on this page…'
                  aria-label='Private margin note'
                />
                <button
                  type='submit'
                  class='primary-pill'
                >
                  Add private note
                </button>
              </form>
              <div
                class='notes-list'
                id='wk-private-notes-list'
              />
            </div>
          </div>
        </aside>

        <div
          class='type-popover'
          id='wk-type-popover'
          hidden
          role='dialog'
          aria-label='Typography settings'
        >
          <div class='tp-head'>
            <strong>Typography</strong>
            <span class='tp-sub'>Reader view</span>
          </div>

          <div class='tp-group'>
            <span class='tp-label'>Typeface</span>
            <div class='seg-row'>
              <button
                type='button'
                class='seg-opt'
                data-set-font='sans'
                data-active='true'
              >
                Sans
              </button>
              <button
                type='button'
                class='seg-opt serif-preview'
                data-set-font='serif'
              >
                Serif
              </button>
            </div>
          </div>

          <div class='tp-group'>
            <span class='tp-label'>Text size</span>
            <div class='seg-row four'>
              <button
                type='button'
                class='seg-opt'
                data-set-size='sm'
              >
                S
              </button>
              <button
                type='button'
                class='seg-opt'
                data-set-size='md'
                data-active='true'
              >
                M
              </button>
              <button
                type='button'
                class='seg-opt'
                data-set-size='lg'
              >
                L
              </button>
              <button
                type='button'
                class='seg-opt'
                data-set-size='xl'
              >
                XL
              </button>
            </div>
          </div>

          <div class='tp-group'>
            <span class='tp-label'>Line width</span>
            <div class='seg-row three'>
              <button
                type='button'
                class='seg-opt'
                data-set-width='narrow'
              >
                Narrow
              </button>
              <button
                type='button'
                class='seg-opt'
                data-set-width='normal'
                data-active='true'
              >
                Normal
              </button>
              <button
                type='button'
                class='seg-opt'
                data-set-width='wide'
              >
                Wide
              </button>
            </div>
          </div>
        </div>

        <div
          class='member-card-pop'
          id='wk-member-card-pop'
          hidden
          role='dialog'
          aria-label='Member card'
        />

        <div
          class='modal-backdrop'
          id='wk-new-page-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-np-heading'
        >
          <form
            class='nd-box'
            id='wk-new-page-form'
          >
            <div class='nd-head'>
              <h3 id='wk-np-heading'>Create wiki page</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-new-page'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nd-body'>
              <label class='field-lbl'>
                <span>Title</span>
                <input
                  id='wk-np-title'
                  type='text'
                  placeholder='e.g. Offline Sync Guide'
                  required
                />
              </label>
              <div class='nd-grid-2'>
                <label class='field-lbl'>
                  <span>Folder</span>
                  <select id='wk-np-folder'>
                    <option value='Start Here'>Start Here</option>
                    <option value='Community Norms'>
                      Community Norms
                    </option>
                    <option value='Design System'>Design System</option>
                    <option value='Engineering'>Engineering</option>
                    <option value='Events & Ops'>Events &amp; Ops</option>
                  </select>
                </label>
                <label class='field-lbl'>
                  <span>Status</span>
                  <select id='wk-np-status'>
                    <option value='draft'>Draft</option>
                    <option value='verified'>Verified</option>
                  </select>
                </label>
              </div>
              <label class='field-lbl'>
                <span>Template</span>
                <select id='wk-np-template'>
                  <option value='blank'>Clean blank page</option>
                  <option value='guide'>
                    How-to guide (with checklist)
                  </option>
                  <option value='rfc'>Proposal / Decision note</option>
                </select>
              </label>
            </div>
            <div class='nd-foot'>
              <button
                type='button'
                class='nd-cancel'
                data-action='close-new-page'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='nd-submit'
              >
                Create &amp; edit
              </button>
            </div>
          </form>
        </div>

        <div
          class='modal-backdrop'
          id='wk-commit-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='wk-cm-heading'
        >
          <form
            class='nd-box small'
            id='wk-commit-form'
          >
            <div class='nd-head'>
              <h3 id='wk-cm-heading'>Save revision</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-commit'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nd-body'>
              <label class='field-lbl'>
                <span>Short summary of what changed</span>
                <input
                  id='wk-cm-note'
                  type='text'
                  placeholder='Clarified contrast ratios and checklist items'
                  required
                />
              </label>
            </div>
            <div class='nd-foot'>
              <button
                type='button'
                class='nd-cancel'
                data-action='close-commit'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='nd-submit'
              >
                Save snapshot
              </button>
            </div>
          </form>
        </div>

        <div
          class='drawer-scrim'
          id='wk-drawer-scrim'
          hidden
        />

        <div
          class='palette-backdrop'
          id='wk-palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Quick find and commands'
        >
          <div class='palette-box'>
            <div class='pal-input-row'>
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='1.85'
                stroke-linecap='round'
                aria-hidden='true'
              >
                <circle
                  cx='11'
                  cy='11'
                  r='7.5'
                />
                <path d='m20.5 20.5-4.1-4.1' />
              </svg>
              <input
                id='wk-palette-input'
                type='text'
                placeholder='Search pages, headings, modes, or commands…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div
              class='pal-list'
              id='wk-palette-list'
            />
          </div>
        </div>
      </div>
    </Window>
  )
}

export default WikiView
