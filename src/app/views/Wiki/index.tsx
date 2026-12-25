import * as css from './style.css'
import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import * as windowBrowser from '../Window/browser.ts'
import * as browser from './browser.ts'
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
    <div class={css.sideHead}>
      <span class={css.sideTitle}>Wiki</span>
      <span
        class={css.sideCount}
        id='wk-tree-count'
      >
        {SEED_PAGES.length}
      </span>
      <button
        type='button'
        class={`${css.iconBtn} ${css.sm} ${css.mobileOnly}`}
        onclick={windowBrowser.closeWindowDrawers}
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
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='wk-open-palette-btn'
        onclick={browser.showPalette}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search wiki…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class={css.sideTopLinks}>
        <button
          type='button'
          class={`${css.navRow} ${css.active}`}
          data-open-home=''
          aria-current='page'
          onclick={browser.showHome}
        >
          <Icon
            name='house'
            size={15}
          />
          <span>Overview</span>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-set-view='graph'
          onclick={browser.selectView}
        >
          <Icon
            name='graph'
            size={15}
          />
          <span>Knowledge graph</span>
        </button>
      </div>

      <div class={css.sideFilterWrap}>
        <input
          id='wk-tree-search'
          class={css.treeFilter}
          type='search'
          placeholder='Filter pages…'
          aria-label='Filter wiki pages'
          autoComplete='off'
          oninput={browser.searchTree}
        />
      </div>

      <nav
        class={css.tree}
        id='wk-tree-list'
        aria-label='Wiki spaces'
        onclick={browser.handleClick}
      >
        {FOLDERS.map((folder) => {
          const pages = SEED_PAGES.filter((p) => p.folder === folder)
          return (
            <div
              class={css.folder}
              data-folder={folder}
            >
              <button
                type='button'
                class={css.folderBtn}
                data-toggle-folder={folder}
                aria-expanded='true'
              >
                <Icon
                  name='caret-down'
                  size={12}
                  class={css.caret}
                />
                <span>{folder}</span>
                <small>{pages.length}</small>
              </button>
              <div class={css.folderItems}>
                {pages.map((page) => (
                  <button
                    type='button'
                    class={css.pageRow}
                    data-open-page={page.id}
                  >
                    <Icon
                      name='file-text'
                      size={14}
                      class={css.pageIc}
                    />
                    <span class={css.pageName}>{page.title}</span>
                    {page.status !== 'verified' ? (
                      <span
                        class={`${css.flag} ${css[page.status] ?? css.isVerified}`}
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

      <div class={css.sideFoot}>
        <button
          type='button'
          class={`${css.ghostBtn} ${css.full}`}
          id='wk-export-vault-btn'
          title='Export backup JSON'
          onclick={browser.exportVault}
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
    <div class={css.topbar}>
      <div class={css.topbarLeft}>
        <button
          type='button'
          class={`${css.iconBtn} ${css.mobileSidebarBtn}`}
          onclick={windowBrowser.toggleWindowSidebar}
          aria-label='Open wiki navigation'
        >
          <Icon
            name='sidebar-simple'
            size={16}
          />
        </button>

        <div
          class={css.crumb}
          id='wk-crumb'
        >
          <button
            type='button'
            class={css.crumbBtn}
            data-open-home=''
            onclick={browser.showHome}
          >
            Wiki
          </button>
          <span
            id='wk-crumb-sep-1'
            class={css.crumbSep}
            hidden
            aria-hidden='true'
          >
            /
          </span>
          <span
            id='wk-crumb-folder'
            class={css.crumbFolder}
            hidden
          />
          <span
            id='wk-crumb-sep-2'
            class={css.crumbSep}
            aria-hidden='true'
          >
            /
          </span>
          <strong
            id='wk-crumb-title'
            class={css.crumbTitle}
          >
            Overview
          </strong>
        </div>
      </div>

      <div class={css.topbarRight}>
        <div
          class={css.modeTabs}
          id='wk-mode-tabs'
          role='tablist'
          aria-label='Page view'
          hidden
        >
          <button
            type='button'
            class={css.modeTab}
            data-set-view='read'
            aria-pressed='true'
            onclick={browser.selectView}
          >
            Read
          </button>
          <button
            type='button'
            class={css.modeTab}
            data-set-view='edit'
            aria-pressed='false'
            onclick={browser.selectView}
          >
            Edit
          </button>
          <button
            type='button'
            class={css.modeTab}
            data-set-view='diff'
            aria-pressed='false'
            onclick={browser.selectView}
          >
            History
          </button>
          <button
            type='button'
            class={css.modeTab}
            data-set-view='graph'
            aria-pressed='false'
            onclick={browser.selectView}
          >
            Graph
          </button>
        </div>

        <button
          type='button'
          class={css.iconBtn}
          id='wk-copy-link-btn'
          title='Copy link'
          aria-label='Copy link to page'
          onclick={browser.copyPageLink}
          hidden
        >
          <Icon
            name='link'
            size={15}
          />
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='wk-pin-btn'
          aria-pressed='false'
          title='Pin page'
          aria-label='Pin page'
          onclick={browser.togglePin}
          hidden
        >
          <Icon
            name='push-pin'
            size={15}
          />
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='wk-font-toggle-btn'
          title='Toggle serif / sans reading font'
          aria-label='Toggle reading typeface'
          onclick={browser.toggleFont}
          hidden
        >
          <Icon
            name='text-aa'
            size={15}
          />
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='wk-export-md-btn'
          title='Download Markdown'
          aria-label='Download Markdown'
          onclick={browser.exportMarkdown}
          hidden
        >
          <Icon
            name='download-simple'
            size={15}
          />
        </button>

        <button
          type='button'
          class={`${css.iconBtn} ${css.mobileAsideBtn}`}
          onclick={windowBrowser.toggleWindowAside}
          aria-label='Toggle page details'
        >
          <Icon
            name='list'
            size={16}
          />
        </button>

        <button
          type='button'
          class={css.primaryBtn}
          id='wk-top-new-btn'
          data-open-new-page=''
          onclick={browser.showNewPageModal}
        >
          <Icon
            name='plus'
            size={14}
          />
          <span class={css.btnLabel}>New page</span>
        </button>
      </div>
    </div>
  )

  const asideHead = (
    <div class={css.asideHead}>
      <div
        class={css.asideTabs}
        id='wk-aside-tabs'
        role='tablist'
        hidden
      >
        <button
          type='button'
          class={css.asideTab}
          data-aside-tab='outline'
          aria-pressed='true'
          onclick={browser.selectAsideTab}
        >
          Outline
        </button>
        <button
          type='button'
          class={css.asideTab}
          data-aside-tab='links'
          aria-pressed='false'
          onclick={browser.selectAsideTab}
        >
          Links
          <span
            class={css.asideTabNum}
            id='wk-links-badge'
          >
            0
          </span>
        </button>
      </div>
      <span
        class={css.asideStaticTitle}
        id='wk-aside-static-title'
      >
        Activity
      </span>
      <button
        type='button'
        class={`${css.iconBtn} ${css.sm} ${css.mobileOnly}`}
        onclick={windowBrowser.closeWindowDrawers}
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
    <div class={css.asideBody}>
      <div id='wk-aside-home'>
        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Recently updated</h3>
          <div
            class={css.asideList}
            id='wk-aside-recent'
            onclick={browser.handleClick}
          >
            {recentPages.map((p) => {
              const author = MEMBERS[p.authorId] ?? MEMBERS.nina
              return (
                <button
                  type='button'
                  class={css.recentRow}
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

        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Contributors</h3>
          <div class={css.asideList}>
            {Object.values(MEMBERS).map((m) => (
              <div class={css.contribRow}>
                <img
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={`${css.avatar} ${css.xs} ${m.illus ? css.illus : ''}`.trim()}
                />
                <div class={css.contribMeta}>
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
          <section class={css.asideSec}>
            <h3 class={css.asideLabel}>On this page</h3>
            <nav
              class={css.toc}
              id='wk-toc-list'
              aria-label='Table of contents'
              onclick={browser.handleClick}
            />
          </section>

          <section
            class={css.asideSec}
            id='wk-doc-info'
            onchange={browser.handleChange}
          />

          <section class={`${css.asideSec} ${css.asideActions}`}>
            <button
              type='button'
              class={`${css.ghostBtn} ${css.full}`}
              id='wk-verify-btn'
              onclick={browser.verifyPage}
            >
              <Icon
                name='check-circle'
                size={14}
              />
              <span>Mark verified today</span>
            </button>
            <button
              type='button'
              class={`${css.ghostBtn} ${css.full}`}
              id='wk-duplicate-btn'
              onclick={browser.duplicatePage}
            >
              <Icon
                name='copy'
                size={14}
              />
              <span>Duplicate page</span>
            </button>
            <button
              type='button'
              class={`${css.ghostBtn} ${css.full}`}
              id='wk-print-btn'
              onclick={browser.printPage}
            >
              <Icon
                name='printer'
                size={14}
              />
              <span>Print clean copy</span>
            </button>
            <button
              type='button'
              class={`${css.ghostBtn} ${css.full} ${css.dangerBtn}`}
              id='wk-delete-btn'
              onclick={browser.deletePage}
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
              class={`${css.ghostBtn} ${css.full}`}
              id='wk-reset-vault-btn'
              onclick={browser.resetVault}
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
          onclick={browser.handleClick}
          hidden
        />
      </div>
    </div>
  )

  return (
    <Shell>
    <div
      class={css.root}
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
          class={css.stage}
          id='wk-view-home'
        >
          <div class={css.homeInner}>
            <header class={css.homeHead}>
              <h1>Handbook &amp; Wiki</h1>
              <p>
                Shared guides, design standards, and lasting decisions
                — searchable, linked, and verified.
              </p>
              <div
                class={css.healthStrip}
                id='wk-health-strip'
                onclick={browser.handleClick}
              >
                <span>
                  <strong>{health.total}</strong> docs
                </span>
                <span aria-hidden='true'>·</span>
                <span class={css.verified}>
                  <strong>{health.verified}</strong> verified
                </span>
                <span aria-hidden='true'>·</span>
                <button
                  type='button'
                  class={`${css.healthBtn} ${css.stale}`}
                  data-filter-status='stale'
                >
                  <strong>{health.stale}</strong> needs review
                </button>
                <span aria-hidden='true'>·</span>
                <button
                  type='button'
                  class={`${css.healthBtn} ${css.draft}`}
                  data-filter-status='draft'
                >
                  <strong>{health.draft}</strong> draft
                </button>
                <span aria-hidden='true'>·</span>
                <button
                  type='button'
                  class={css.healthBtn}
                  data-set-view='graph'
                >
                  <strong>{health.orphans}</strong> unlinked
                </button>
              </div>
            </header>

            <div
              id='wk-home-content' class={css.homeContent}
              onclick={browser.handleClick}
            >
              {stalePages.length > 0 ? (
                <section
                  class={css.reviewBox}
                  aria-label='Docs needing review'
                >
                  <div class={css.reviewHead}>
                    <Icon
                      name='warning-circle'
                      size={16}
                    />
                    <strong>Needs review</strong>
                    <span>
                      Check accuracy or update before sharing
                    </span>
                  </div>
                  <div class={css.reviewList}>
                    {stalePages.map((p) => (
                      <div class={css.reviewRow}>
                        <button
                          type='button'
                          class={css.reviewTitle}
                          data-open-page={p.id}
                        >
                          {p.title}
                        </button>
                        <span class={css.reviewMeta}>
                          {p.folder} · Updated{' '}
                          {formatShortDate(p.updatedAt)}
                        </span>
                        <button
                          type='button'
                          class={css.textAction}
                          data-quick-verify={p.id}
                        >
                          Mark verified
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <section class={css.homeSec}>
                <h2 class={css.homeSecTitle}>Pinned guides</h2>
                <div class={css.pinGrid}>
                  {pinnedPages.map((p) => (
                    <button
                      type='button'
                      class={css.pinCard}
                      data-open-page={p.id}
                    >
                      <span class={css.pinSpace}>{p.folder}</span>
                      <strong>{p.title}</strong>
                      <p>{extractExcerpt(p.body, 110)}</p>
                      <span class={css.pinMeta}>
                        {STATUS_LABELS[p.status]} ·{' '}
                        {formatShortDate(p.updatedAt)}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section class={css.homeSec}>
                <h2 class={css.homeSecTitle}>Spaces</h2>
                <div class={css.spacesGrid}>
                  {FOLDERS.map((folder) => {
                    const docs = SEED_PAGES.filter(
                      (p) => p.folder === folder
                    )
                    return (
                      <div class={css.spaceCol}>
                        <h3>
                          {folder} <small>{docs.length}</small>
                        </h3>
                        <ul>
                          {docs.map((p) => (
                            <li>
                              <button
                                type='button'
                                class={css.spaceLink}
                                data-open-page={p.id}
                              >
                                <span>{p.title}</span>
                                <small
                                  class={`${css.statusTxt} ${css[p.status] ?? css.isVerified}`}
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
          class={css.stage}
          id='wk-view-read'
          onscroll={browser.syncReaderProgress}
          hidden
        >
          <article
            class={css.docWrap}
            id='wk-doc-mount'
            onclick={browser.handleClick}
            onchange={browser.handleChange}
          />
        </div>

        {/* EDITOR VIEW */}
        <div
          class={`${css.stage} ${css.stageEditor}`}
          id='wk-view-edit'
          hidden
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
                class={`${css.toolBtn} ${css.accent}`}
                id='wk-insert-link-btn'
                title='Insert [[Wiki Link]]'
                onclick={browser.insertWikiLink}
              >
                [[Link]]
              </button>
            </div>

            <div
              class={css.seg}
              role='group'
              aria-label='Editor layout'
            >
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

          <div
            class={css.edGrid}
            id='wk-ed-grid'
            data-pane='split'
          >
            <div class={css.edSrc}>
              <input
                id='wk-ed-title'
                class={css.edTitle}
                type='text'
                placeholder='Page title…'
                aria-label='Page title'
                oninput={browser.updateDraftTitle}
              />
              <textarea
                id='wk-ed-body'
                class={css.edTextarea}
                placeholder='Write Markdown here… type [[ to link another page'
                aria-label='Markdown content'
                oninput={browser.updateDraftBody}
              />
              <div
                class={css.suggest}
                id='wk-suggest'
                role='listbox'
                aria-label='Link a page'
                onclick={browser.handleClick}
                hidden
              />
            </div>

            <div class={css.edPrev}>
              <div class={css.edPrevLabel}>Preview</div>
              <div class={css.edPrevScroll}>
                <h1
                  class={css.docTitle}
                  id='wk-ed-prev-title'
                />
                <div
                  class={css.prose}
                  id='wk-ed-prev-body'
                />
              </div>
            </div>
          </div>

          <footer class={css.edFoot}>
            <span
              class={css.edState}
              id='wk-ed-state'
            >
              Saved locally
            </span>
            <span
              class={css.edStats}
              id='wk-ed-stats'
            >
              0 words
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

        {/* HISTORY / DIFF VIEW */}
        <div
          class={`${css.stage} ${css.stageDiff}`}
          id='wk-view-diff'
          hidden
        >
          <div class={css.diffBar}>
            <div class={css.diffPickers}>
              <label>
                <span>From</span>
                <select
                  id='wk-diff-from'
                  aria-label='Compare from revision'
                  onchange={browser.selectDiffFrom}
                />
              </label>
              <span aria-hidden='true'>→</span>
              <label>
                <span>To</span>
                <select
                  id='wk-diff-to'
                  aria-label='Compare to revision'
                  onchange={browser.selectDiffTo}
                />
              </label>
            </div>

            <div class={css.diffRight}>
              <span
                class={css.diffAdd}
                id='wk-diff-add'
              >
                +0
              </span>
              <span
                class={css.diffDel}
                id='wk-diff-del'
              >
                −0
              </span>
              <div
                class={css.seg}
                role='group'
                aria-label='Diff layout'
              >
                <button
                  type='button'
                  data-diff-mode='unified'
                  aria-pressed='true'
                  onclick={browser.selectDiffMode}
                >
                  Unified
                </button>
                <button
                  type='button'
                  data-diff-mode='side'
                  aria-pressed='false'
                  onclick={browser.selectDiffMode}
                >
                  Split
                </button>
              </div>
              <button
                type='button'
                class={css.ghostBtn}
                id='wk-diff-restore-btn'
                onclick={browser.restoreRevision}
              >
                Restore From
              </button>
            </div>
          </div>

          <div
            class={css.diffBody}
            id='wk-diff-mount'
          />
        </div>

        {/* KNOWLEDGE GRAPH VIEW */}
        <div
          class={`${css.stage} ${css.stageGraph}`}
          id='wk-view-graph'
          hidden
        >
          <div class={css.graphBar}>
            <div
              class={css.seg}
              role='group'
              aria-label='Graph scope'
            >
              <button
                type='button'
                data-graph-scope='global'
                aria-pressed='true'
                onclick={browser.selectGraphScope}
              >
                All pages
              </button>
              <button
                type='button'
                data-graph-scope='local'
                aria-pressed='false'
                onclick={browser.selectGraphScope}
              >
                Connected to current
              </button>
            </div>

            <span
              class={css.graphStat}
              id='wk-graph-stat'
            />
            <span class={css.grow} />
            <div class={css.graphLegend}>
              <span>
                <i class={css.verified} />
                Verified
              </span>
              <span>
                <i class={css.stale} />
                Needs review
              </span>
              <span>
                <i class={css.orphan} />
                Unlinked
              </span>
            </div>
          </div>

          <div class={css.graphStage}>
            <svg
              id='wk-graph-svg'
              class={css.graphSvg}
              onclick={browser.openGraphNode}
              onkeydown={browser.activateGraphNode}
              onmouseover={browser.highlightGraphNode}
              onmouseout={browser.clearGraphHighlight}
              viewBox='0 0 820 520'
              role='img'
              aria-label='Wiki page link graph'
            />
          </div>
        </div>
      </Window>

      {/* NEW PAGE MODAL */}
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
              <Icon
                name='x'
                size={15}
              />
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
            <button
              type='submit'
              class={css.primaryBtn}
            >
              Create &amp; edit
            </button>
          </footer>
        </form>
      </div>

      {/* SAVE REVISION MODAL */}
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
              <Icon
                name='x'
                size={15}
              />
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
            <button
              type='submit'
              class={css.primaryBtn}
            >
              Save snapshot
            </button>
          </footer>
        </form>
      </div>

      {/* COMMAND PALETTE */}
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
    </div>
    </Shell>
  )
}

export default WikiView
