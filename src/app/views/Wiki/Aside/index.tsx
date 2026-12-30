import { Avatar, Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export type AsideViewMode =
  'home' | 'read' | 'edit' | 'diff' | 'graph'
type WikiStatus = 'verified' | 'stale' | 'draft'

export interface AsideMember {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus?: boolean
}

export interface AsideRevision {
  id: string
  date: string
  authorId: string
  note: string
  body: string
}

export interface AsidePage {
  id: string
  title: string
  folder: string
  authorId: string
  status: WikiStatus
  pinned: boolean
  banner: string
  updatedAt: string
  isCustom?: boolean
  body: string
  revisions: AsideRevision[]
}

const FOLDERS: string[] = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

const STATUS_LABELS: Record<WikiStatus, string> = {
  verified: 'Verified',
  stale: 'Needs review',
  draft: 'Draft'
}

const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
const CODE_BLOCK_RE = /```([\w-]*)\n([\s\S]*?)```/g
const INLINE_CODE_RE = /`[^`]+`/g
const WORD_CHAR_RE = /[a-z0-9]/i
const HEADING_RE = /^(#{2,3})\s+(.+)$/
const SLUG_NON_ALNUM_RE = /[^a-z0-9]+/g
const SLUG_EDGE_RE = /^-+|-+$/g
const WORD_SPLIT_RE = /\s+/

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(SLUG_NON_ALNUM_RE, '-')
      .replace(SLUG_EDGE_RE, '') || 'section'
  )
}

function countWords(markdown: string): number {
  const cleaned = markdown
    .replace(CODE_BLOCK_RE, ' ')
    .replace(WIKI_LINK_RE, '$1')
    .trim()
  if (!cleaned) {
    return 0
  }
  return cleaned
    .split(WORD_SPLIT_RE)
    .filter((tok) => WORD_CHAR_RE.test(tok)).length
}

function estimateReadMin(markdown: string): number {
  return Math.max(1, Math.ceil(countWords(markdown) / 220))
}

function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) {
    return iso
  }
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function extractHeadings(markdown: string) {
  const out: { id: string; level: 2 | 3; text: string }[] = []
  const seen = new Map<string, number>()
  const stripped = markdown.replace(CODE_BLOCK_RE, '')
  for (const rawLine of stripped.split('\n')) {
    const m = HEADING_RE.exec(rawLine.trim())
    if (!m) {
      continue
    }
    const level: 2 | 3 = m[1].length === 3 ? 3 : 2
    const text = m[2].replace(WIKI_LINK_RE, '$1').trim()
    const base = slugify(text)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    out.push({
      id: count === 0 ? base : `${base}-${count}`,
      level,
      text
    })
  }
  return out
}

function extractWikiLinks(markdown: string): string[] {
  const stripped = markdown
    .replace(CODE_BLOCK_RE, '')
    .replace(INLINE_CODE_RE, '')
  const out: string[] = []
  const seen = new Set<string>()
  WIKI_LINK_RE.lastIndex = 0
  let match = WIKI_LINK_RE.exec(stripped)
  while (match) {
    const raw = match[1].split('|')[0].trim()
    const key = raw.toLowerCase()
    if (raw && !seen.has(key)) {
      seen.add(key)
      out.push(raw)
    }
    match = WIKI_LINK_RE.exec(stripped)
  }
  return out
}

function resolvePageByTitle(title: string, pages: AsidePage[]) {
  const lower = title.trim().toLowerCase()
  return pages.find(
    (p) => p.title.toLowerCase() === lower || p.id === lower
  )
}

function findBacklinks(target: AsidePage, pages: AsidePage[]) {
  const targetTitle = target.title.toLowerCase()
  const out: {
    pageId: string
    title: string
    folder: string
    snippet: string
  }[] = []
  for (const page of pages) {
    if (page.id === target.id) {
      continue
    }
    const lines = page.body.split('\n')
    const hitLine = lines.find((line) => {
      const links = extractWikiLinks(line)
      return links.some((l) => l.toLowerCase() === targetTitle)
    })
    if (hitLine) {
      out.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        snippet: hitLine
          .replace(/^[-*>\s]+/, '')
          .replace(/^\[[ xX]\]\s+/, '')
          .replace(WIKI_LINK_RE, '$1')
          .trim()
      })
    }
  }
  return out
}

function findUnlinkedMentions(target: AsidePage, pages: AsidePage[]) {
  const title = target.title
  if (title.length < 4) {
    return []
  }
  const lowerTitle = title.toLowerCase()
  const out: {
    pageId: string
    title: string
    folder: string
    snippet: string
  }[] = []

  for (const page of pages) {
    if (page.id === target.id) {
      continue
    }
    const stripped = page.body
      .replace(CODE_BLOCK_RE, '')
      .replace(INLINE_CODE_RE, '')
      .replace(WIKI_LINK_RE, '')
    const lines = stripped.split('\n')
    const hitLine = lines.find((line) =>
      line.toLowerCase().includes(lowerTitle)
    )
    if (hitLine) {
      out.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        snippet: hitLine.trim().slice(0, 140)
      })
    }
  }
  return out
}

export function AsideTabs({
  activeView = 'home',
  page = null,
  allPages = []
}: {
  activeView?: AsideViewMode
  page?: AsidePage | null
  allPages?: AsidePage[]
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
  recentPages: AsidePage[]
  activeView?: AsideViewMode
  page?: AsidePage | null
  allPages?: AsidePage[]
  members?: Record<string, AsideMember>
}) {
  const showDocAside = Boolean(page) && activeView !== 'home'
  const headings =
    page && showDocAside ? extractHeadings(page.body) : []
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
      <div
        id='wk-aside-home'
        hidden={showDocAside}
      >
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
              <div
                key={m.id}
                class={css.contribRow}
              >
                <Avatar
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={css.memberPortrait}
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

      <div
        id='wk-aside-doc'
        hidden={!showDocAside}
      >
        <div id='wk-aside-outline'>
          <section class={css.asideSec}>
            <h3 class={css.asideLabel}>On this page</h3>
            <nav
              class={css.toc}
              id='wk-toc-list'
              aria-label='Table of contents'
            >
              {showDocAside && headings.length > 0
                ? headings.map((h) => (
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
                : null}
              {showDocAside && headings.length === 0 ? (
                <p class={css.emptyNote}>No section headings yet.</p>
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
                    {countWords(page.body)} words ·{' '}
                    {estimateReadMin(page.body)} min
                  </strong>
                </div>
                <div class={css.infoRow}>
                  <span>Space</span>
                  <Form action={api.updateWikiPageMeta}>
                    <input
                      type='hidden'
                      name='pageId'
                      value={page.id}
                    />
                    <select
                      class={css.infoSelect}
                      id='wk-meta-folder'
                      name='folder'
                      aria-label='Page space'
                      onchange={browser.submitMetaForm}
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
                  <Form action={api.updateWikiPageMeta}>
                    <input
                      type='hidden'
                      name='pageId'
                      value={page.id}
                    />
                    <select
                      class={css.infoSelect}
                      id='wk-meta-status'
                      name='status'
                      aria-label='Page status'
                      onchange={browser.submitMetaForm}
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
            <section
              class={css.asideSec}
              data-variant='actions'
            >
              {page.status !== 'verified' ? (
                <button
                  action={api.verifyWikiPage}
                  data={{ pageId: page.id }}
                  class={css.actionGhost}
                  data-full='true'
                  id='wk-verify-btn'
                >
                  <Icon
                    name='check-circle'
                    size={14}
                  />
                  <span>Mark verified today</span>
                </button>
              ) : null}
              <button
                action={api.duplicateWikiPage}
                data={{ pageId: page.id }}
                class={css.actionGhost}
                data-full='true'
                id='wk-duplicate-btn'
              >
                <Icon
                  name='copy'
                  size={14}
                />
                <span>Duplicate page</span>
              </button>
              <button
                type='button'
                class={css.actionGhost}
                data-full='true'
                id='wk-print-btn'
                onclick={browser.printPage}
              >
                <Icon
                  name='printer'
                  size={14}
                />
                <span>Print clean copy</span>
              </button>
              {allPages.length > 1 ? (
                <button
                  action={api.deleteWikiPage}
                  data={{ pageId: page.id }}
                  class={css.actionGhost}
                  data-full='true'
                  data-tone='danger'
                  id='wk-delete-btn'
                >
                  <Icon
                    name='trash'
                    size={14}
                  />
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
                  <p class={css.emptyNote}>
                    No other pages link here yet.
                  </p>
                )}
              </section>

              <section class={css.asideSec}>
                <h3 class={css.asideLabel}>
                  Outgoing links ({outgoingLabels.length})
                </h3>
                {outgoingLabels.length > 0 ? (
                  <div class={css.asideList}>
                    {outgoingLabels.map((label) => {
                      const target = resolvePageByTitle(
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
                              {target.folder} ·{' '}
                              {STATUS_LABELS[target.status]}
                            </p>
                          </a>
                        )
                      }
                      return (
                        <div
                          key={label}
                          class={css.linkItem}
                        >
                          <div class={css.linkItemHead}>
                            <strong>{label}</strong>
                            <button
                              type='button'
                              class={css.textAction}
                              data-create-missing={label}
                              onclick={browser.createMissingPage}
                            >
                              + Create
                            </button>
                          </div>
                          <p>
                            Missing page — click Create to draft it.
                          </p>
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
                      <div
                        key={m.pageId}
                        class={css.linkItem}
                      >
                        <div class={css.linkItemHead}>
                          <a
                            href={`/wiki/page/${encodeURIComponent(m.pageId)}`}
                            class={css.link}
                            data-open-page={m.pageId}
                          >
                            {m.title}
                          </a>
                          {page ? (
                            <button
                              action={api.linkWikiMention}
                              data={{
                                targetPageId: page.id,
                                sourcePageId: m.pageId
                              }}
                              class={css.textAction}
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
                  <p class={css.emptyNote}>
                    No plain-text mentions found.
                  </p>
                )}
              </section>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
