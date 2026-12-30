import { Avatar } from '#ui'
import * as api from './api.ts'
import * as css from './style.css'

import type { AsidePost, AsideSeries } from './api.ts'

export interface AsideQueryState {
  filter: string
  tag: string | null
  series: string | null
  author: string | null
  sort: string
  q: string
  layout: string
}

function blogPostHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`
}

function buildBlogHref(
  query: AsideQueryState,
  overrides: Partial<AsideQueryState> = {}
): string {
  const next: AsideQueryState = { ...query, ...overrides }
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

function getTagCounts(
  posts: AsidePost[]
): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1)
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

function getSeriesStats(
  series: AsideSeries,
  posts: AsidePost[]
): { count: number; totalMin: number } {
  const members = series.postIds
    .map((id) => posts.find((p) => p.id === id))
    .filter((p): p is AsidePost => Boolean(p))
  const totalMin = members.reduce((sum, p) => sum + p.readMin, 0)
  return { count: members.length, totalMin }
}

export async function Aside({
  mode,
  query,
  activePost
}: {
  mode: 'index' | 'article'
  query: AsideQueryState
  activePost?: AsidePost
}) {
  const {
    authors,
    posts: ordered,
    series: allSeries
  } = await api.getAsideData()
  const savedPosts = ordered.filter((post) => post.saved)
  const tagCounts = getTagCounts(ordered)
  const writers = Object.values(authors).filter((author) =>
    ordered.some((post) => post.authorId === author.id)
  )

  if (mode === 'article' && activePost) {
    const headings = activePost.blocks.filter(
      (block): block is { id: string; type: 'h2'; text: string } =>
        block.type === 'h2' && typeof block.text === 'string'
    )
    const author =
      authors[activePost.authorId] ?? Object.values(authors)[0]

    return (
      <div class={css.asideBody}>
        <div
          id='blog-aside-article'
          style='display:contents'
        >
          <section class={css.asideSection}>
            <h3 class={css.asideLabel}>On this page</h3>
            <nav
              class={css.asideList}
              id='blog-toc-list'
              aria-label='Article sections'
            >
              {headings.length > 0 ? (
                headings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    class={css.tocBtn}
                  >
                    {heading.text}
                  </a>
                ))
              ) : (
                <p class={css.asideEmpty}>Single-section essay.</p>
              )}
            </nav>
          </section>

          <section class={css.asideSection}>
            <h3 class={css.asideLabel}>Post details</h3>
            <div
              class={css.asideEmpty}
              id='blog-art-details'
            >
              {author.name} · {activePost.category} ·{' '}
              {activePost.date} · {activePost.readMin} min read
            </div>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div class={css.asideBody}>
      <div
        id='blog-aside-index'
        style='display:contents'
      >
        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>
            <span>Bookmarks</span>
            <span id='blog-aside-saved-count'>
              {savedPosts.length}
            </span>
          </h3>
          <div
            class={css.asideList}
            id='blog-aside-saved-list'
          >
            {savedPosts.length === 0 ? (
              <p class={css.asideEmpty}>
                Bookmark posts to keep them handy here.
              </p>
            ) : (
              savedPosts.map((post) => (
                <a
                  key={post.id}
                  href={blogPostHref(post.slug)}
                  class={css.savedItem}
                >
                  <strong>{post.title}</strong>
                  <span>
                    {post.category} · {post.readMin} min read
                  </span>
                </a>
              ))
            )}
          </div>
        </section>

        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>Series</h3>
          <div
            class={css.asideList}
            id='blog-aside-series'
          >
            {allSeries.map((series) => {
              const stats = getSeriesStats(series, ordered)
              const active = query.series === series.id
              const href = buildBlogHref(query, {
                series: active ? null : series.id
              })

              return (
                <a
                  key={series.id}
                  href={href}
                  class={css.seriesBtn}
                  aria-pressed={active ? 'true' : 'false'}
                >
                  <strong>{series.title}</strong>
                  <span>
                    {stats.count} posts · {stats.totalMin} min total
                  </span>
                </a>
              )
            })}
          </div>
        </section>

        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>Topics</h3>
          <div
            class={css.topicList}
            id='blog-aside-topics'
          >
            {tagCounts.map(({ tag, count }) => {
              const active = query.tag === tag
              const href = buildBlogHref(query, {
                tag: active ? null : tag
              })

              return (
                <a
                  key={tag}
                  href={href}
                  class={css.topicBtn}
                  aria-pressed={active ? 'true' : 'false'}
                >
                  <span>#{tag}</span>
                  <small>{count}</small>
                </a>
              )
            })}
          </div>
        </section>

        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>Authors</h3>
          <div
            class={css.asideList}
            id='blog-aside-authors'
          >
            {writers.map((author) => {
              const count = ordered.filter(
                (post) => post.authorId === author.id
              ).length
              const active = query.author === author.id
              const href = buildBlogHref(query, {
                author: active ? null : author.id
              })

              return (
                <a
                  key={author.id}
                  href={href}
                  class={css.writerBtn}
                  aria-pressed={active ? 'true' : 'false'}
                >
                  <Avatar
                    src={author.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.memberPortrait}
                    data-size='xs'
                    data-illus={
                      author.illustrated ? 'true' : undefined
                    }
                  />
                  <div class={css.writerInfo}>
                    <strong>{author.name}</strong>
                    <span>
                      {author.role} · {count}{' '}
                      {count === 1 ? 'post' : 'posts'}
                    </span>
                  </div>
                </a>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
