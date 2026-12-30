import { Icon } from '#ui'

import * as api from './api.ts'
import * as css from './style.css'

const FOLDERS = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

const STATUS_LABELS: Record<string, string> = {
  verified: 'Verified',
  stale: 'Needs review',
  draft: 'Draft'
}

const CODE_BLOCK_RE = /```([\w-]*)\n([\s\S]*?)```/g
const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g

function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function extractExcerpt(markdown: string, maxLen = 110): string {
  const lines = markdown
    .replace(CODE_BLOCK_RE, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !l.startsWith('#') &&
        !l.startsWith('|') &&
        !l.startsWith('> [!')
    )
  const first = (lines[0] ?? '')
    .replace(/^>\s*/, '')
    .replace(WIKI_LINK_RE, '$1')
    .replaceAll('**', '')
    .replaceAll('*', '')
    .replaceAll('`', '')
    .trim()
  if (first.length <= maxLen) return first
  const sliced = first.slice(0, maxLen - 1)
  const lastSpace = sliced.lastIndexOf(' ')
  const clean =
    lastSpace > maxLen * 0.55 ? sliced.slice(0, lastSpace) : sliced
  return `${clean.trimEnd()}…`
}

export interface HomeWikiPage {
  id: string
  title: string
  folder: string
  authorId: string
  status: string
  pinned: boolean
  updatedAt: string
  body: string
}

export interface HomeWikiMember {
  id: string
  name: string
}

function countOrphans(pages: HomeWikiPage[]): number {
  const linksByPage = new Map<string, string[]>()
  for (const page of pages) {
    const stripped = page.body
      .replace(CODE_BLOCK_RE, '')
      .replaceAll(/`[^`]+`/g, '')
    const targets: string[] = []
    WIKI_LINK_RE.lastIndex = 0
    let match = WIKI_LINK_RE.exec(stripped)
    while (match) {
      const raw = match[1].split('|')[0].trim().toLowerCase()
      const hit = pages.find(
        (p) => p.title.toLowerCase() === raw || p.id === raw
      )
      if (hit && hit.id !== page.id) {
        targets.push(hit.id)
      }
      match = WIKI_LINK_RE.exec(stripped)
    }
    linksByPage.set(page.id, targets)
  }

  let orphans = 0
  for (const page of pages) {
    const outgoing = linksByPage.get(page.id)?.length ?? 0
    let incoming = 0
    for (const [srcId, targets] of linksByPage.entries()) {
      if (srcId !== page.id && targets.includes(page.id)) {
        incoming += 1
      }
    }
    if (outgoing === 0 && incoming === 0) {
      orphans += 1
    }
  }
  return orphans
}

export function Home({
  statusFilter = null,
  allPages,
  members
}: {
  statusFilter?: 'stale' | 'draft' | null
  allPages: HomeWikiPage[]
  members: Record<string, HomeWikiMember>
}) {
  const health = {
    total: allPages.length,
    verified: allPages.filter((p) => p.status === 'verified').length,
    stale: allPages.filter((p) => p.status === 'stale').length,
    draft: allPages.filter((p) => p.status === 'draft').length,
    orphans: countOrphans(allPages)
  }
  const pinnedPages = allPages.filter((p) => p.pinned)
  const stalePages = allPages.filter((p) => p.status === 'stale')
  const filteredPages = statusFilter
    ? allPages.filter((p) => p.status === statusFilter)
    : []

  return (
    <div
      class={css.stage}
      id='wk-view-home'
    >
      <div class={css.homeInner}>
        <header class={css.homeHead}>
          <h1>Handbook &amp; Wiki</h1>
          <p>
            Shared guides, design standards, and lasting decisions —
            searchable, linked, and verified.
          </p>
          <div
            class={css.healthStrip}
            id='wk-health-strip'
          >
            <span>
              <strong>{health.total}</strong> docs
            </span>
            <span aria-hidden='true'>·</span>
            <span class={css.verified}>
              <strong>{health.verified}</strong> verified
            </span>
            <span aria-hidden='true'>·</span>
            <a
              href='/wiki?status=stale'
              class={css.healthBtn}
              data-status='stale'
              data-filter-status='stale'
            >
              <strong>{health.stale}</strong> needs review
            </a>
            <span aria-hidden='true'>·</span>
            <a
              href='/wiki?status=draft'
              class={css.healthBtn}
              data-status='draft'
              data-filter-status='draft'
            >
              <strong>{health.draft}</strong> draft
            </a>
            <span aria-hidden='true'>·</span>
            <a
              href='/wiki/graph'
              class={css.healthBtn}
              data-set-view='graph'
            >
              <strong>{health.orphans}</strong> unlinked
            </a>
          </div>
        </header>

        <div
          id='wk-home-content'
          class={css.homeContent}
        >
          {statusFilter ? (
            <section
              class={css.reviewBox}
              aria-label={`${STATUS_LABELS[statusFilter]} pages`}
            >
              <div class={css.reviewHead}>
                <Icon
                  name='magnifying-glass'
                  size={16}
                />
                <strong>
                  {STATUS_LABELS[statusFilter]} (
                  {filteredPages.length})
                </strong>
                <a
                  href='/wiki'
                  class={css.textAction}
                  data-clear-home-filter=''
                >
                  Show all
                </a>
              </div>
              <div class={css.reviewList}>
                {filteredPages.map((p) => {
                  const author = members[p.authorId]
                  return (
                    <div class={css.reviewRow}>
                      <a
                        href={`/wiki/page/${encodeURIComponent(p.id)}`}
                        class={css.reviewTitle}
                        data-open-page={p.id}
                      >
                        {p.title}
                      </a>
                      <span class={css.reviewMeta}>
                        {p.folder} · {author?.name ?? 'Member'} ·
                        Updated {formatShortDate(p.updatedAt)}
                      </span>
                      {p.status !== 'verified' ? (
                        <button
                          action={api.verifyWikiPage}
                          data={{ pageId: p.id }}
                          class={css.textAction}
                        >
                          Mark verified
                        </button>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </section>
          ) : (
            <>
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
                        <a
                          href={`/wiki/page/${encodeURIComponent(p.id)}`}
                          class={css.reviewTitle}
                          data-open-page={p.id}
                        >
                          {p.title}
                        </a>
                        <span class={css.reviewMeta}>
                          {p.folder} · Updated{' '}
                          {formatShortDate(p.updatedAt)}
                        </span>
                        <button
                          action={api.verifyWikiPage}
                          data={{ pageId: p.id }}
                          class={css.textAction}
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
                    <a
                      href={`/wiki/page/${encodeURIComponent(p.id)}`}
                      class={css.pinCard}
                      data-open-page={p.id}
                    >
                      <span class={css.pinSpace}>{p.folder}</span>
                      <strong>{p.title}</strong>
                      <p>{extractExcerpt(p.body, 110)}</p>
                      <span class={css.pinMeta}>
                        {STATUS_LABELS[p.status] ?? p.status} ·{' '}
                        {formatShortDate(p.updatedAt)}
                      </span>
                    </a>
                  ))}
                </div>
              </section>

              <section class={css.homeSec}>
                <h2 class={css.homeSecTitle}>Spaces</h2>
                <div class={css.spacesGrid}>
                  {FOLDERS.map((folder) => {
                    const docs = allPages.filter(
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
                              <a
                                href={`/wiki/page/${encodeURIComponent(p.id)}`}
                                class={css.spaceLink}
                                data-open-page={p.id}
                              >
                                <span>{p.title}</span>
                                <small
                                  class={css.statusTxt}
                                  data-status={p.status}
                                >
                                  {p.status === 'verified'
                                    ? formatShortDate(p.updatedAt)
                                    : (STATUS_LABELS[p.status] ??
                                      p.status)}
                                </small>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
