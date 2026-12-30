import { Icon } from '#ui'

import { WindowHeader } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

type TopbarFilter =
  'all' | 'Engineering' | 'Design' | 'Product' | 'Saved'

interface TopbarQueryState {
  filter: string
  tag: string | null
  series: string | null
  author: string | null
  sort: string
  q: string
  layout: string
}

interface TopbarPost {
  id: string
  category: string
  readMin: number
  saved: boolean
}

function buildBlogHref(
  query: TopbarQueryState,
  overrides: Partial<TopbarQueryState> = {}
): string {
  const next: TopbarQueryState = { ...query, ...overrides }
  const params = new URLSearchParams()

  if (next.filter !== 'all') {
    params.set('filter', next.filter)
  }
  if (next.tag) {
    params.set('tag', next.tag)
  }
  if (next.series) {
    params.set('series', next.series)
  }
  if (next.author) {
    params.set('author', next.author)
  }
  if (next.sort !== 'latest') {
    params.set('sort', next.sort)
  }
  if (next.q.trim()) {
    params.set('q', next.q.trim())
  }
  if (next.layout !== 'list') {
    params.set('layout', next.layout)
  }

  const qs = params.toString()
  return qs ? `/blog?${qs}` : '/blog'
}

const FILTER_TABS: Array<{ id: TopbarFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'Engineering', label: 'Engineering' },
  { id: 'Design', label: 'Design' },
  { id: 'Product', label: 'Product' },
  { id: 'Saved', label: 'Saved' }
]

export function Topbar({
  savedCount,
  mode,
  query,
  activePost
}: {
  savedCount: number
  mode: 'index' | 'article'
  query: TopbarQueryState
  activePost?: TopbarPost
}) {
  return (
    <WindowHeader
      actions={
        <div class={css.topbarRight}>
          {mode === 'index' ? (
            <form
              method='get'
              action='/blog'
              style='display:contents'
            >
              {query.filter !== 'all' ? (
                <input
                  type='hidden'
                  name='filter'
                  value={query.filter}
                />
              ) : null}
              {query.tag ? (
                <input
                  type='hidden'
                  name='tag'
                  value={query.tag}
                />
              ) : null}
              {query.series ? (
                <input
                  type='hidden'
                  name='series'
                  value={query.series}
                />
              ) : null}
              {query.author ? (
                <input
                  type='hidden'
                  name='author'
                  value={query.author}
                />
              ) : null}
              {query.sort !== 'latest' ? (
                <input
                  type='hidden'
                  name='sort'
                  value={query.sort}
                />
              ) : null}
              {query.layout !== 'list' ? (
                <input
                  type='hidden'
                  name='layout'
                  value={query.layout}
                />
              ) : null}
              <label
                class={css.searchWrap}
                id='blog-search-wrap'
                aria-label='Search blog posts'
              >
                <Icon
                  name='magnifying-glass'
                  size={14}
                />
                <input
                  type='search'
                  id='blog-search-input'
                  name='q'
                  class={css.searchInput}
                  placeholder='Search posts…'
                  value={query.q}
                  autoComplete='off'
                />
              </label>
            </form>
          ) : (
            <div
              id='blog-art-top-actions'
              style='display:contents'
            >
              <button
                type='button'
                class={css.actionIcon}
                id='blog-top-copy-btn'
                aria-label='Copy link to post'
                title='Copy link'
                onclick={browser.copyCurrentPostLink}
              >
                <Icon
                  name='link'
                  size={16}
                />
              </button>
              {activePost ? (
                <button
                  action={api.toggleBlogSave}
                  data={{ postId: activePost.id }}
                  class={css.actionIcon}
                  id='blog-top-save-btn'
                  aria-pressed={activePost.saved ? 'true' : 'false'}
                  aria-label={
                    activePost.saved
                      ? 'Remove bookmark'
                      : 'Bookmark post'
                  }
                  title={
                    activePost.saved
                      ? 'Remove bookmark'
                      : 'Bookmark post'
                  }
                >
                  <Icon
                    name='bookmark-simple'
                    size={16}
                  />
                </button>
              ) : null}
            </div>
          )}

          <button
            type='button'
            class={css.actionPrimary}
            id='blog-open-composer'
            onclick={browser.openComposer}
          >
            <Icon
              name='pencil-simple'
              size={14}
            />
            <span class={css.primaryLabel}>Write post</span>
          </button>
        </div>
      }
    >
      {mode === 'index' ? (
        <div
          class={css.topbarLeft}
          id='blog-bar-index'
        >
          <span class={css.brand}>Blog</span>
          <nav
            class={css.tabs}
            aria-label='Blog categories'
          >
            {FILTER_TABS.map((tab) => {
              const active = query.filter === tab.id
              const href = buildBlogHref(query, { filter: tab.id })

              return (
                <a
                  key={tab.id}
                  href={href}
                  class={css.tab}
                  data-filter={tab.id}
                  aria-pressed={active ? 'true' : 'false'}
                  aria-current={active ? 'page' : undefined}
                >
                  {tab.label}
                  {tab.id === 'Saved' ? (
                    <span
                      class={css.tabCount}
                      id='blog-saved-count'
                    >
                      {savedCount}
                    </span>
                  ) : null}
                </a>
              )
            })}
          </nav>
        </div>
      ) : (
        <div
          class={css.topbarLeft}
          id='blog-bar-article'
        >
          <a
            href='/blog'
            class={css.backBtn}
            id='blog-back-btn'
          >
            <Icon
              name='arrow-left'
              size={15}
            />
            <span>All posts</span>
          </a>
          {activePost ? (
            <span
              class={css.crumb}
              id='blog-art-crumb'
            >
              {activePost.category} · {activePost.readMin} min read
            </span>
          ) : null}
        </div>
      )}
    </WindowHeader>
  )
}
