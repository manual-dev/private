import { getContext } from '#context'
import { verifyWikiPage } from '../api.ts'
import * as asideCss from '../Aside/style.css'
import * as documentCss from '../Document/style.css'
import * as editorCss from '../Editor/style.css'
import { getAdjacentPages } from '../graphDiff.ts'
import { WikiLayout, WikiNotFound } from '../layout.tsx'
import { WikiMarkdown } from '../markdown.tsx'
import {
  estimateReadMin,
  findBacklinks,
  formatShortDate
} from '../markdownUtils.ts'
import { getWikiPageById, listWikiMembers, listWikiPages } from '../queries.ts'
import { STATUS_LABELS } from '../shared.tsx'
import * as css from '../style.css'
import * as readBrowser from './browser.ts'

export const route = '/wiki/page/:id'

export async function WikiReadPageView() {
  const ctx = getContext()
  const id = ctx.params.id ?? ''
  const [page, allPages, members] = await Promise.all([
    getWikiPageById(id),
    listWikiPages(),
    listWikiMembers()
  ])

  if (!page) {
    ctx.statusCode = 404
    return <WikiNotFound />
  }

  const author = members[page.authorId]
  const readMin = estimateReadMin(page.body)
  const backlinks = findBacklinks(page, allPages)
  const { prev, next } = getAdjacentPages(page.id, allPages)
  const statusText =
    page.status === 'verified'
      ? `Verified ${formatShortDate(page.updatedAt)}`
      : `${STATUS_LABELS[page.status]} · ${formatShortDate(page.updatedAt)}`

  return (
    <WikiLayout activeView='read' page={page} routeMode>
      <div
        class={css.stage}
        id='wk-view-read'
        onscroll={readBrowser.syncReaderProgress}
      >
        <article
          class={documentCss.docWrap}
          id='wk-doc-mount'
          onclick={readBrowser.handleClick}
        >
          {page.status === 'stale' ? (
            <div class={documentCss.staleBanner}>
              <div>
                <strong>Needs review</strong>
                <span>
                  Last updated {formatShortDate(page.updatedAt)}. Verify
                  accuracy before sharing.
                </span>
              </div>
              <div class={documentCss.staleActions}>
                <a
                  href={`/wiki/page/${encodeURIComponent(page.id)}/edit`}
                  class={css.ghostBtn}
                  data-set-view='edit'
                >
                  Edit
                </a>
                <button
                  action={verifyWikiPage}
                  data={{ pageId: page.id }}
                  class={css.primaryBtn}
                >
                  Verify today
                </button>
              </div>
            </div>
          ) : null}

          {page.banner ? (
            <figure class={documentCss.docBanner}>
              <img src={page.banner} alt='' />
            </figure>
          ) : null}

          <header class={documentCss.docHeader}>
            <div class={documentCss.docKicker}>
              <span class={documentCss.docSpace}>{page.folder}</span>
              <span aria-hidden='true'>·</span>
              <span class={css.statusTxt} data-status={page.status}>
                {statusText}
              </span>
              <span aria-hidden='true'>·</span>
              <span>{readMin} min read</span>
            </div>
            <h1 class={editorCss.docTitle}>{page.title}</h1>
            <div class={documentCss.docByline}>
              {author ? (
                <img
                  src={author.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={asideCss.avatar}
                  data-size='xs'
                  data-illus={author.illus ? 'true' : 'false'}
                />
              ) : null}
              <strong>{author?.name ?? 'Member'}</strong>
              <span aria-hidden='true'>·</span>
              <span>{author?.role ?? 'Contributor'}</span>
            </div>
          </header>

          <div class={documentCss.prose}>
            <WikiMarkdown markdown={page.body} pages={allPages} />
          </div>

          {backlinks.length > 0 ? (
            <section class={documentCss.backlinksFoot}>
              <h3>
                Referenced by {backlinks.length}{' '}
                {backlinks.length === 1 ? 'page' : 'pages'}
              </h3>
              <div class={documentCss.blGrid}>
                {backlinks.map((bl) => (
                  <a
                    key={bl.pageId}
                    href={`/wiki/page/${encodeURIComponent(bl.pageId)}`}
                    class={documentCss.blCard}
                    data-open-page={bl.pageId}
                  >
                    <strong>{bl.title}</strong>
                    <span>{bl.snippet}</span>
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          {prev || next ? (
            <nav class={documentCss.pager} aria-label='Adjacent pages'>
              {prev ? (
                <a
                  href={`/wiki/page/${encodeURIComponent(prev.id)}`}
                  class={documentCss.pagerBtn}
                  data-open-page={prev.id}
                >
                  <span>← Previous</span>
                  <strong>{prev.title}</strong>
                </a>
              ) : (
                <span />
              )}
              {next ? (
                <a
                  href={`/wiki/page/${encodeURIComponent(next.id)}`}
                  class={documentCss.pagerBtn}
                  data-dir='next'
                  data-open-page={next.id}
                >
                  <span>Next →</span>
                  <strong>{next.title}</strong>
                </a>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </article>
      </div>
    </WikiLayout>
  )
}

export default WikiReadPageView
