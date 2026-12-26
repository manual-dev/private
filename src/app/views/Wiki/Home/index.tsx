import { Icon } from '#ui'
import * as browser from '../browser.ts'
import {
  FOLDERS,
  SEED_PAGES,
  extractExcerpt,
  formatShortDate
} from '../data.ts'
import type { WikiPage } from '../data.ts'
import { STATUS_LABELS } from '../shared.tsx'
import * as parentCss from '../style.css'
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
}

export function Home({ health, pinnedPages, stalePages }: HomeProps) {
  return (
    <div class={parentCss.stage} id='wk-view-home'>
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
              class={`${css.healthBtn} ${parentCss.stale}`}
              data-filter-status='stale'
            >
              <strong>{health.stale}</strong> needs review
            </button>
            <span aria-hidden='true'>·</span>
            <button
              type='button'
              class={`${css.healthBtn} ${parentCss.draft}`}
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
          id='wk-home-content'
          class={css.homeContent}
          onclick={browser.handleClick}
        >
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
                              class={`${parentCss.statusTxt} ${parentCss[p.status] ?? parentCss.isVerified}`}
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
  )
}
