import { Icon } from '#ui'
import * as wikiData from '../data.ts'
import * as documentCss from '../Document/style.css'
import * as homeCss from '../Home/style.css'
import { STATUS_LABELS } from '../shared.tsx'
import * as asideBrowser from './browser.ts'
import * as css from './style.css'

import type { WikiPage, WikiViewMode } from '../data.ts'

export function AsideTabs({
  activeView = 'home',
  page = null,
  allPages = wikiData.SEED_PAGES
}: {
  activeView?: WikiViewMode
  page?: WikiPage | null
  allPages?: WikiPage[]
}) {
  const showDocAside = Boolean(page) && activeView !== 'home'
  const linkCount =
    page && showDocAside
      ? wikiData.findBacklinks(page, allPages).length +
        wikiData.extractWikiLinks(page.body).length +
        wikiData.findUnlinkedMentions(page, allPages).length
      : 0

  return (
    <>
      <div
        class={css.asideTabs}
        id='wk-aside-tabs'
        role='tablist'
        hidden={!showDocAside}
      >
        <button
          type='button'
          class={css.asideTab}
          data-aside-tab='outline'
          aria-pressed='true'
          onclick={asideBrowser.selectAsideTab}
        >
          Outline
        </button>
        <button
          type='button'
          class={css.asideTab}
          data-aside-tab='links'
          aria-pressed='false'
          onclick={asideBrowser.selectAsideTab}
        >
          Links
          <span class={css.asideTabNum} id='wk-links-badge'>
            {linkCount}
          </span>
        </button>
      </div>
      <span
        class={css.asideStaticTitle}
        id='wk-aside-static-title'
        hidden={showDocAside}
      >
        {activeView === 'graph' ? 'Graph activity' : 'Activity'}
      </span>
    </>
  )
}

export function Aside({
  recentPages,
  activeView = 'home',
  page = null,
  allPages = wikiData.SEED_PAGES
}: {
  recentPages: WikiPage[]
  activeView?: WikiViewMode
  page?: WikiPage | null
  allPages?: WikiPage[]
}) {
  const showDocAside = Boolean(page) && activeView !== 'home'
  const headings = page && showDocAside ? wikiData.extractHeadings(page.body) : []
  const author =
    page && showDocAside
      ? (wikiData.MEMBERS[page.authorId] ?? wikiData.MEMBERS.nina)
      : null
  const backlinks =
    page && showDocAside ? wikiData.findBacklinks(page, allPages) : []
  const outgoingLabels =
    page && showDocAside ? wikiData.extractWikiLinks(page.body) : []
  const mentions =
    page && showDocAside ? wikiData.findUnlinkedMentions(page, allPages) : []

  return (
    <div class={css.asideBody}>
      <div id='wk-aside-home' hidden={showDocAside}>
        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Recently updated</h3>
          <div
            class={css.asideList}
            id='wk-aside-recent'
            onclick={asideBrowser.handleClick}
          >
            {recentPages.map((p) => {
              const rowAuthor = wikiData.MEMBERS[p.authorId] ?? wikiData.MEMBERS.nina
              return (
                <a
                  key={p.id}
                  href={`/wiki/page/${encodeURIComponent(p.id)}`}
                  class={css.recentRow}
                  data-open-page={p.id}
                >
                  <strong>{p.title}</strong>
                  <span>
                    {rowAuthor.name} · {wikiData.formatShortDate(p.updatedAt)}
                  </span>
                </a>
              )
            })}
          </div>
        </section>

        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Contributors</h3>
          <div class={css.asideList}>
            {Object.values(wikiData.MEMBERS).map((m) => (
              <div key={m.id} class={css.contribRow}>
                <img
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={css.avatar}
                  data-size='xs'
                  data-illus={m.illus ? 'true' : 'false'}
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

      <div id='wk-aside-doc' hidden={!showDocAside}>
        <div id='wk-aside-outline'>
          <section class={css.asideSec}>
            <h3 class={css.asideLabel}>On this page</h3>
            <nav
              class={css.toc}
              id='wk-toc-list'
              aria-label='Table of contents'
              onclick={asideBrowser.handleClick}
            >
              {showDocAside ? (
                headings.length > 0 ? (
                  headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#sec-${encodeURIComponent(h.id)}`}
                      class={css.tocBtn}
                      data-level={String(h.level)}
                      data-jump-heading={`sec-${h.id}`}
                    >
                      {h.text}
                    </a>
                  ))
                ) : (
                  <p class={css.emptyNote}>No section headings yet.</p>
                )
              ) : null}
            </nav>
          </section>

          <section
            class={css.asideSec}
            id='wk-doc-info'
            onchange={asideBrowser.handleChange}
          >
            {page && author ? (
              <div class={css.infoGrid}>
                <div class={css.infoRow}>
                  <span>Owner</span>
                  <strong>{author.name}</strong>
                </div>
                <div class={css.infoRow}>
                  <span>Updated</span>
                  <strong>{wikiData.formatShortDate(page.updatedAt)}</strong>
                </div>
                <div class={css.infoRow}>
                  <span>Revisions</span>
                  <strong>{page.revisions.length}</strong>
                </div>
                <div class={css.infoRow}>
                  <span>Length</span>
                  <strong>
                    {wikiData.countWords(page.body)} words ·{' '}
                    {wikiData.estimateReadMin(page.body)} min
                  </strong>
                </div>
                <div class={css.infoRow}>
                  <span>Space</span>
                  <select
                    class={css.infoSelect}
                    id='wk-meta-folder'
                    aria-label='Page space'
                  >
                    {wikiData.FOLDERS.map((folder) => (
                      <option
                        key={folder}
                        value={folder}
                        selected={folder === page.folder}
                      >
                        {folder}
                      </option>
                    ))}
                  </select>
                </div>
                <div class={css.infoRow}>
                  <span>Status</span>
                  <select
                    class={css.infoSelect}
                    id='wk-meta-status'
                    aria-label='Page status'
                  >
                    <option
                      value='verified'
                      selected={page.status === 'verified'}
                    >
                      Verified
                    </option>
                    <option
                      value='stale'
                      selected={page.status === 'stale'}
                    >
                      Needs review
                    </option>
                    <option
                      value='draft'
                      selected={page.status === 'draft'}
                    >
                      Draft
                    </option>
                  </select>
                </div>
              </div>
            ) : null}
          </section>

          <section class={css.asideSec} data-variant='actions'>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-verify-btn'
              onclick={asideBrowser.verifyPage}
              hidden={page?.status === 'verified'}
            >
              <Icon name='check-circle' size={14} />
              <span>Mark verified today</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-duplicate-btn'
              onclick={asideBrowser.duplicatePage}
            >
              <Icon name='copy' size={14} />
              <span>Duplicate page</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-print-btn'
              onclick={asideBrowser.printPage}
            >
              <Icon name='printer' size={14} />
              <span>Print clean copy</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              data-tone='danger'
              id='wk-delete-btn'
              onclick={asideBrowser.deletePage}
              hidden={allPages.length <= 1}
            >
              <Icon name='trash' size={14} />
              <span>Delete page</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-reset-vault-btn'
              onclick={asideBrowser.resetVault}
            >
              <Icon name='arrow-counter-clockwise' size={14} />
              <span>Reset local edits</span>
            </button>
          </section>
        </div>

        <div
          id='wk-aside-links'
          onclick={asideBrowser.handleClick}
          hidden
        >
          {showDocAside ? (
            <>
              <section class={css.asideSec}>
                <h3 class={css.asideLabel}>
                  Incoming backlinks ({backlinks.length})
                </h3>
                {backlinks.length > 0 ? (
                  <div class={css.asideList}>
                    {backlinks.map((bl) => (
                      <a
                        key={bl.pageId}
                        href={`/wiki/page/${encodeURIComponent(bl.pageId)}`}
                        class={css.linkItem}
                        data-open-page={bl.pageId}
                      >
                        <div class={css.linkItemHead}>
                          <strong>{bl.title}</strong>
                        </div>
                        <p>{bl.snippet}</p>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p class={css.emptyNote}>No other pages link here yet.</p>
                )}
              </section>

              <section class={css.asideSec}>
                <h3 class={css.asideLabel}>
                  Outgoing links ({outgoingLabels.length})
                </h3>
                {outgoingLabels.length > 0 ? (
                  <div class={css.asideList}>
                    {outgoingLabels.map((label) => {
                      const target = wikiData.resolvePageByTitle(
                        label,
                        allPages
                      )
                      if (target) {
                        return (
                          <a
                            key={label}
                            href={`/wiki/page/${encodeURIComponent(target.id)}`}
                            class={css.linkItem}
                            data-open-page={target.id}
                          >
                            <strong>{target.title}</strong>
                            <p>
                              {target.folder} · {STATUS_LABELS[target.status]}
                            </p>
                          </a>
                        )
                      }
                      return (
                        <div key={label} class={css.linkItem}>
                          <div class={css.linkItemHead}>
                            <strong>{label}</strong>
                            <button
                              type='button'
                              class={homeCss.textAction}
                              data-create-missing={label}
                            >
                              + Create
                            </button>
                          </div>
                          <p>Missing page — click Create to draft it.</p>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p class={css.emptyNote}>
                    Add [[Page Title]] in the editor to connect docs.
                  </p>
                )}
              </section>

              <section class={css.asideSec}>
                <h3 class={css.asideLabel}>
                  Unlinked mentions ({mentions.length})
                </h3>
                {mentions.length > 0 ? (
                  <div class={css.asideList}>
                    {mentions.map((m) => (
                      <div key={m.pageId} class={css.linkItem}>
                        <div class={css.linkItemHead}>
                          <a
                            href={`/wiki/page/${encodeURIComponent(m.pageId)}`}
                            class={documentCss.link}
                            data-open-page={m.pageId}
                          >
                            {m.title}
                          </a>
                          <button
                            type='button'
                            class={homeCss.textAction}
                            data-link-mention={m.pageId}
                          >
                            Link it
                          </button>
                        </div>
                        <p>{m.snippet}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p class={css.emptyNote}>No plain-text mentions found.</p>
                )}
              </section>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
