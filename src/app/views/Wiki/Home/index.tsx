import { Icon } from '#ui'
import * as wikiData from '../data.ts'
import type { WikiPage, WikiStatus } from '../data.ts'
import { STATUS_LABELS } from '../shared.tsx'
import * as homeBrowser from './browser.ts'
import * as css from './style.css'

interface HomeProps {
  health: {
    total: number
    verified: number
    stale: number
    draft: number
    orphans: number
  }
  pinnedPages: WikiPage[]
  stalePages: WikiPage[]
  statusFilter?: WikiStatus | null
  allPages?: WikiPage[]
}

export function Home({
  health,
  pinnedPages,
  stalePages,
  statusFilter = null,
  allPages = wikiData.SEED_PAGES
}: HomeProps) {
  const filteredPages = statusFilter
    ? allPages.filter((p) => p.status === statusFilter)
    : []

  return (
    <div class={css.stage} id='wk-view-home'>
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
            onclick={homeBrowser.handleClick}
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
          onclick={homeBrowser.handleClick}
        >
          {statusFilter ? (
            <section
              class={css.reviewBox}
              aria-label={`${STATUS_LABELS[statusFilter]} pages`}
            >
              <div class={css.reviewHead}>
                <Icon name='magnifying-glass' size={16} />
                <strong>
                  {STATUS_LABELS[statusFilter]} ({filteredPages.length})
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
                  const author =
                    wikiData.MEMBERS[p.authorId] ?? wikiData.MEMBERS.nina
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
                        {p.folder} · {author.name} · Updated{' '}
                        {wikiData.formatShortDate(p.updatedAt)}
                      </span>
                      {p.status !== 'verified' ? (
                        <button
                          type='button'
                          class={css.textAction}
                          data-quick-verify={p.id}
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
                    <Icon name='warning-circle' size={16} />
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
                          {wikiData.formatShortDate(p.updatedAt)}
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
                    <a
                      href={`/wiki/page/${encodeURIComponent(p.id)}`}
                      class={css.pinCard}
                      data-open-page={p.id}
                    >
                      <span class={css.pinSpace}>{p.folder}</span>
                      <strong>{p.title}</strong>
                      <p>{wikiData.extractExcerpt(p.body, 110)}</p>
                      <span class={css.pinMeta}>
                        {STATUS_LABELS[p.status]} ·{' '}
                        {wikiData.formatShortDate(p.updatedAt)}
                      </span>
                    </a>
                  ))}
                </div>
              </section>

              <section class={css.homeSec}>
                <h2 class={css.homeSecTitle}>Spaces</h2>
                <div class={css.spacesGrid}>
                  {wikiData.FOLDERS.map((folder) => {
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
                                    ? wikiData.formatShortDate(p.updatedAt)
                                    : STATUS_LABELS[p.status]}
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
