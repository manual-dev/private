import { Form, Icon } from '#ui'
import {
  deleteWikiPage,
  duplicateWikiPage,
  linkWikiMention,
  updateWikiPageMeta,
  verifyWikiPage
} from '../api.ts'
import * as documentCss from '../Document/style.css'
import * as homeCss from '../Home/style.css'
import {
  countWords,
  estimateReadMin,
  extractHeadings,
  extractWikiLinks,
  findBacklinks,
  findUnlinkedMentions,
  formatShortDate,
  resolvePageByTitle
} from '../markdownUtils.ts'
import { FOLDERS } from '../meta.ts'
import { STATUS_LABELS } from '../shared.tsx'
import * as asideBrowser from './browser.ts'
import * as css from './style.css'

import type { WikiMember, WikiPage, WikiViewMode } from '../types.ts'

export function AsideTabs({
  activeView = 'home',
  page = null,
  allPages = []
}: {
  activeView?: WikiViewMode
  page?: WikiPage | null
  allPages?: WikiPage[]
}) {
  const showDocAside = Boolean(page) && activeView !== 'home'
  const linkCount =
    page && showDocAside
      ? findBacklinks(page, allPages).length +
        extractWikiLinks(page.body).length +
        findUnlinkedMentions(page, allPages).length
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
  allPages = [],
  members = {}
}: {
  recentPages: WikiPage[]
  activeView?: WikiViewMode
  page?: WikiPage | null
  allPages?: WikiPage[]
  members?: Record<string, WikiMember>
}) {
  const showDocAside = Boolean(page) && activeView !== 'home'
  const headings = page && showDocAside ? extractHeadings(page.body) : []
  const author =
    page && showDocAside ? (members[page.authorId] ?? null) : null
  const backlinks =
    page && showDocAside ? findBacklinks(page, allPages) : []
  const outgoingLabels =
    page && showDocAside ? extractWikiLinks(page.body) : []
  const mentions =
    page && showDocAside ? findUnlinkedMentions(page, allPages) : []

  return (
    <div class={css.asideBody}>
      <div id='wk-aside-home' hidden={showDocAside}>
        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Recently updated</h3>
          <div
            class={css.asideList}
            id='wk-aside-recent'
          >
            {recentPages.map((p) => {
              const rowAuthor = members[p.authorId]
              return (
                <a
                  key={p.id}
                  href={`/wiki/page/${encodeURIComponent(p.id)}`}
                  class={css.recentRow}
                  data-open-page={p.id}
                >
                  <strong>{p.title}</strong>
                  <span>
                    {rowAuthor?.name ?? 'Member'} ·{' '}
                    {formatShortDate(p.updatedAt)}
                  </span>
                </a>
              )
            })}
          </div>
        </section>

        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Contributors</h3>
          <div class={css.asideList}>
            {Object.values(members).map((m) => (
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
          >
            {page ? (
              <div class={css.infoGrid}>
                <div class={css.infoRow}>
                  <span>Owner</span>
                  <strong>{author?.name ?? 'Member'}</strong>
                </div>
                <div class={css.infoRow}>
                  <span>Updated</span>
                  <strong>{formatShortDate(page.updatedAt)}</strong>
                </div>
                <div class={css.infoRow}>
                  <span>Revisions</span>
                  <strong>{page.revisions.length}</strong>
                </div>
                <div class={css.infoRow}>
                  <span>Length</span>
                  <strong>
                    {countWords(page.body)} words · {estimateReadMin(page.body)}{' '}
                    min
                  </strong>
                </div>
                <div class={css.infoRow}>
                  <span>Space</span>
                  <Form action={updateWikiPageMeta}>
                    <input type='hidden' name='pageId' value={page.id} />
                    <select
                      class={css.infoSelect}
                      id='wk-meta-folder'
                      name='folder'
                      aria-label='Page space'
                      onchange={asideBrowser.submitMetaForm}
                    >
                      {FOLDERS.map((folder) => (
                        <option
                          key={folder}
                          value={folder}
                          selected={folder === page.folder}
                        >
                          {folder}
                        </option>
                      ))}
                    </select>
                  </Form>
                </div>
                <div class={css.infoRow}>
                  <span>Status</span>
                  <Form action={updateWikiPageMeta}>
                    <input type='hidden' name='pageId' value={page.id} />
                    <select
                      class={css.infoSelect}
                      id='wk-meta-status'
                      name='status'
                      aria-label='Page status'
                      onchange={asideBrowser.submitMetaForm}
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
                  </Form>
                </div>
              </div>
            ) : null}
          </section>

          {page ? (
            <section class={css.asideSec} data-variant='actions'>
              {page.status !== 'verified' ? (
                <button
                  action={verifyWikiPage}
                  data={{ pageId: page.id }}
                  class={css.ghostBtn}
                  data-full='true'
                  id='wk-verify-btn'
                >
                  <Icon name='check-circle' size={14} />
                  <span>Mark verified today</span>
                </button>
              ) : null}
              <button
                action={duplicateWikiPage}
                data={{ pageId: page.id }}
                class={css.ghostBtn}
                data-full='true'
                id='wk-duplicate-btn'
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
              {allPages.length > 1 ? (
                <button
                  action={deleteWikiPage}
                  data={{ pageId: page.id }}
                  class={css.ghostBtn}
                  data-full='true'
                  data-tone='danger'
                  id='wk-delete-btn'
                >
                  <Icon name='trash' size={14} />
                  <span>Delete page</span>
                </button>
              ) : null}
            </section>
          ) : null}
        </div>

        <div
          id='wk-aside-links'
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
                      const target = resolvePageByTitle(label, allPages)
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
                              onclick={asideBrowser.createMissingPage}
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
                          {page ? (
                            <button
                              action={linkWikiMention}
                              data={{
                                targetPageId: page.id,
                                sourcePageId: m.pageId
                              }}
                              class={homeCss.textAction}
                              data-link-mention={m.pageId}
                            >
                              Link it
                            </button>
                          ) : null}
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
