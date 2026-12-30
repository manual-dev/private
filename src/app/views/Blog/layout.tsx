import { getContext } from '#context'
import { sql } from '#database'
import { Icon } from '#ui'

import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import {
  ArticleNotFound,
  ArticleView
} from './Article/ArticleView.tsx'
import { Aside } from './Aside/index.tsx'
import { Composer } from './Composer/index.tsx'
import { Hero } from './Hero/index.tsx'
import { PostRowCard } from './PostCard/index.tsx'
import { Topbar } from './Topbar/index.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'

import type {
  BlogAuthor,
  BlogBlock,
  BlogCategory,
  BlogComment,
  BlogFilter,
  BlogLayout,
  BlogPost,
  BlogSeries,
  BlogSort
} from './types.ts'

interface BlogQueryState {
  filter: BlogFilter
  tag: string | null
  series: string | null
  author: string | null
  sort: BlogSort
  q: string
  layout: BlogLayout
}

interface BlogPostRow {
  id: string
  slug: string
  title: string
  excerpt: string
  category: BlogCategory
  author_id: string
  date_label: string
  published_at: number
  read_min: number
  series_id: string | null
  series_part: number | null
  featured: number
  image: string
  image_caption: string | null
  alt: string
  tags_json: string
  saved: number
  likes: number
  blocks_json: string
}

interface BlogAuthorRow {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illustrated: number
}

interface BlogSeriesRow {
  id: string
  title: string
  description: string
  sort_order: number
}

interface BlogCommentRow {
  id: string
  post_id: string
  author_id: string
  time_label: string
  sort_order: number
  text: string
  likes: number
}

const VALID_FILTERS = new Set<string>([
  'all',
  'Engineering',
  'Design',
  'Product',
  'Saved'
])
const VALID_SORTS = new Set<string>([
  'latest',
  'popular',
  'discussed'
])
const VALID_LAYOUTS = new Set<string>(['list', 'grid'])

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function parseBlogQuery(): BlogQueryState {
  const sp = new URL(getContext().request.url).searchParams
  const rawFilter = sp.get('filter') ?? 'all'
  const rawSort = sp.get('sort') ?? 'latest'
  const rawLayout = sp.get('layout') ?? 'list'
  const rawAuthor = sp.get('author')
  const rawSeries = sp.get('series')
  const rawTag = sp.get('tag')

  return {
    filter: VALID_FILTERS.has(rawFilter)
      ? (rawFilter as BlogFilter)
      : 'all',
    tag: rawTag ? rawTag : null,
    series: rawSeries ? rawSeries : null,
    author: rawAuthor ? rawAuthor : null,
    sort: VALID_SORTS.has(rawSort) ? (rawSort as BlogSort) : 'latest',
    q: sp.get('q') ?? '',
    layout: VALID_LAYOUTS.has(rawLayout)
      ? (rawLayout as BlogLayout)
      : 'list'
  }
}

function buildBlogHref(
  query: BlogQueryState,
  overrides: Partial<BlogQueryState> = {}
): string {
  const next: BlogQueryState = { ...query, ...overrides }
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

function describeBlogFilters(query: BlogQueryState): string[] {
  const chips: string[] = []
  if (query.filter !== 'all') {
    chips.push(query.filter)
  }
  if (query.series) {
    chips.push(query.series)
  }
  if (query.tag) {
    chips.push(`#${query.tag}`)
  }
  if (query.author) {
    chips.push(query.author)
  }
  if (query.q.trim()) {
    chips.push(`“${query.q.trim()}”`)
  }
  return chips
}

function filterPosts(
  posts: BlogPost[],
  query: BlogQueryState
): BlogPost[] {
  const q = query.q.trim().toLowerCase()
  return posts.filter((post) => {
    if (query.filter === 'Saved' && !post.saved) {
      return false
    }
    if (
      query.filter !== 'all' &&
      query.filter !== 'Saved' &&
      post.category !== query.filter
    ) {
      return false
    }
    if (query.tag && !post.tags.includes(query.tag)) {
      return false
    }
    if (query.series && post.seriesId !== query.series) {
      return false
    }
    if (query.author && post.authorId !== query.author) {
      return false
    }
    if (q) {
      const hay =
        `${post.title} ${post.excerpt} ${post.category} ${post.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) {
        return false
      }
    }
    return true
  })
}

async function getBlogAuthors(): Promise<Record<string, BlogAuthor>> {
  const [rows, err] = await sql<BlogAuthorRow>`SELECT * FROM users`
  if (err) {
    throw err
  }
  const out: Record<string, BlogAuthor> = {}
  for (const row of rows) {
    out[row.id] = {
      id: row.id,
      name: row.name,
      handle: row.handle,
      role: row.role,
      bio: row.bio,
      avatar: row.avatar,
      illustrated: row.illustrated === 1
    }
  }
  return out
}

async function getBlogSeries(): Promise<BlogSeries[]> {
  const [seriesRes, postRes] = await Promise.all([
    sql<BlogSeriesRow>`SELECT * FROM blog_series ORDER BY sort_order ASC`,
    sql<{
      id: string
      series_id: string | null
      series_part: number | null
    }>`
      SELECT id, series_id, series_part FROM blog_posts WHERE series_id IS NOT NULL ORDER BY series_part ASC
    `
  ])
  if (seriesRes[1]) {
    throw seriesRes[1]
  }
  if (postRes[1]) {
    throw postRes[1]
  }

  const postIdsBySeries = new Map<string, string[]>()
  for (const row of postRes[0]) {
    if (!row.series_id) {
      continue
    }
    const list = postIdsBySeries.get(row.series_id) ?? []
    list.push(row.id)
    postIdsBySeries.set(row.series_id, list)
  }

  return seriesRes[0].map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    postIds: postIdsBySeries.get(row.id) ?? []
  }))
}

function queryBlogPostsBySort(sort: BlogSort) {
  if (sort === 'popular') {
    return sql<BlogPostRow>`
      SELECT * FROM blog_posts
      ORDER BY likes DESC, published_at DESC
    `
  }
  if (sort === 'discussed') {
    return sql<BlogPostRow>`
      SELECT p.* FROM blog_posts p
      ORDER BY (
        SELECT COUNT(*) FROM blog_comments c WHERE c.post_id = p.id
      ) DESC, p.published_at DESC
    `
  }
  return sql<BlogPostRow>`
    SELECT * FROM blog_posts
    ORDER BY published_at DESC
  `
}

async function getBlogPosts(
  sort: BlogSort = 'latest'
): Promise<BlogPost[]> {
  const [postRes, commentRes] = await Promise.all([
    queryBlogPostsBySort(sort),
    sql<BlogCommentRow>`SELECT * FROM blog_comments ORDER BY sort_order ASC`
  ])
  if (postRes[1]) {
    throw postRes[1]
  }
  if (commentRes[1]) {
    throw commentRes[1]
  }

  const commentsByPost = new Map<string, BlogComment[]>()
  for (const row of commentRes[0]) {
    const list = commentsByPost.get(row.post_id) ?? []
    list.push({
      id: row.id,
      authorId: row.author_id,
      time: row.time_label,
      text: row.text,
      likes: row.likes
    })
    commentsByPost.set(row.post_id, list)
  }

  return postRes[0].map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    authorId: row.author_id,
    date: row.date_label,
    publishedAt: row.published_at,
    readMin: row.read_min,
    seriesId: row.series_id ?? undefined,
    seriesPart: row.series_part ?? undefined,
    featured: row.featured === 1,
    image: row.image,
    imageCaption: row.image_caption ?? undefined,
    alt: row.alt,
    tags: parseJson<string[]>(row.tags_json, []),
    saved: row.saved === 1,
    likes: row.likes,
    blocks: parseJson<BlogBlock[]>(row.blocks_json, []),
    comments: commentsByPost.get(row.id) ?? []
  }))
}

export async function BlogLayout({
  mode,
  slug
}: {
  mode: 'index' | 'article'
  slug?: string
}) {
  const ctx = getContext()
  const query = parseBlogQuery()

  if (mode === 'article') {
    const [authors, ordered] = await Promise.all([
      getBlogAuthors(),
      getBlogPosts()
    ])
    const savedPosts = ordered.filter((post) => post.saved)
    const post = ordered.find((entry) => entry.slug === (slug ?? ''))

    if (!post) {
      ctx.statusCode = 404

      return (
        <Shell>
          <div
            class={css.root}
            id='blog'
            data-view='article'
          >
            <Window
              header={
                <Topbar
                  savedCount={savedPosts.length}
                  mode='article'
                  query={query}
                />
              }
              context={
                <WindowContext
                  label='Browse sidebar'
                  title='Browse'
                  titleId='blog-aside-title'
                >
                  <Aside
                    mode='index'
                    query={query}
                  />
                </WindowContext>
              }
            >
              <ArticleNotFound />
            </Window>
          </div>
        </Shell>
      )
    }

    return (
      <Shell>
        <div
          class={css.root}
          id='blog'
          data-view='article'
          data-slug={post.slug}
          onload={browser.setupBlog}
        >
          <Window
            header={
              <Topbar
                savedCount={savedPosts.length}
                mode='article'
                query={query}
                activePost={post}
              />
            }
            context={
              <WindowContext
                label='Article outline'
                title='On this page'
                titleId='blog-aside-title'
              >
                <Aside
                  mode='article'
                  query={query}
                  activePost={post}
                />
              </WindowContext>
            }
          >
            <ArticleView
              post={post}
              authors={authors}
              ordered={ordered}
            />
          </Window>

          <Composer />
        </div>
      </Shell>
    )
  }

  const [authors, allPosts, allSeries] = await Promise.all([
    getBlogAuthors(),
    getBlogPosts(query.sort),
    getBlogSeries()
  ])
  const seriesById = new Map(
    allSeries.map((entry) => [entry.id, entry])
  )
  const filtered = filterPosts(allPosts, query)
  const activeFilters = describeBlogFilters(query)
  const showHero =
    activeFilters.length === 0 && query.sort === 'latest'
  const lead = showHero ? filtered[0] : undefined
  const leadAuthor = lead
    ? (authors[lead.authorId] ?? Object.values(authors)[0])
    : undefined
  const secondary = showHero ? filtered.slice(1, 3) : []
  const feedPosts = showHero ? filtered.slice(3) : filtered
  const savedPosts = allPosts.filter((post) => post.saved)

  return (
    <Shell>
      <div
        class={css.root}
        id='blog'
        data-view='index'
        onload={browser.setupBlog}
      >
        <Window
          header={
            <Topbar
              savedCount={savedPosts.length}
              mode='index'
              query={query}
            />
          }
          context={
            <WindowContext
              label='Browse sidebar'
              title='Browse'
              titleId='blog-aside-title'
            >
              <Aside
                mode='index'
                query={query}
              />
            </WindowContext>
          }
        >
          <div
            class={css.stage}
            id='blog-view-index'
          >
            <div class={css.indexInner}>
              {activeFilters.length > 0 ? (
                <div
                  class={css.filterBar}
                  id='blog-filter-bar'
                >
                  <span id='blog-filter-summary'>
                    Filtered by:{' '}
                    <strong>{activeFilters.join(' · ')}</strong>
                  </span>
                  <a
                    href='/blog'
                    class={css.textBtn}
                    id='blog-clear-filters'
                  >
                    Clear filters
                  </a>
                </div>
              ) : null}

              {lead && leadAuthor ? (
                <Hero
                  lead={lead}
                  leadAuthor={leadAuthor}
                  secondary={secondary}
                  query={query}
                />
              ) : null}

              <div class={css.feedHead}>
                <h2 class={css.feedHeading}>
                  <span id='blog-feed-title'>
                    {showHero ? 'More posts' : 'Matching posts'}
                  </span>
                  <span
                    class={css.feedCount}
                    id='blog-feed-count'
                  >
                    {feedPosts.length}
                  </span>
                </h2>

                <div class={css.feedTools}>
                  <select
                    id='blog-sort-select'
                    class={css.select}
                    aria-label='Sort posts'
                    onchange={browser.changeSort}
                  >
                    <option
                      value='latest'
                      selected={query.sort === 'latest'}
                    >
                      Latest
                    </option>
                    <option
                      value='popular'
                      selected={query.sort === 'popular'}
                    >
                      Most liked
                    </option>
                    <option
                      value='discussed'
                      selected={query.sort === 'discussed'}
                    >
                      Most discussed
                    </option>
                  </select>

                  <div
                    class={css.layoutToggle}
                    role='group'
                    aria-label='Feed layout'
                  >
                    <a
                      href={buildBlogHref(query, { layout: 'list' })}
                      class={css.layoutBtn}
                      aria-pressed={
                        query.layout === 'list' ? 'true' : 'false'
                      }
                      aria-label='List layout'
                      title='List layout'
                    >
                      <Icon
                        name='rows'
                        size={13}
                      />
                    </a>
                    <a
                      href={buildBlogHref(query, { layout: 'grid' })}
                      class={css.layoutBtn}
                      aria-pressed={
                        query.layout === 'grid' ? 'true' : 'false'
                      }
                      aria-label='Grid layout'
                      title='Grid layout'
                    >
                      <Icon
                        name='grid-four'
                        size={13}
                      />
                    </a>
                  </div>
                </div>
              </div>

              {feedPosts.length > 0 ? (
                <div
                  class={css.list}
                  id='blog-post-list'
                  data-layout={query.layout}
                >
                  {feedPosts.map((post) => {
                    const author =
                      authors[post.authorId] ??
                      Object.values(authors)[0]
                    const series = post.seriesId
                      ? seriesById.get(post.seriesId)
                      : undefined
                    return (
                      <PostRowCard
                        post={post}
                        author={author}
                        series={series}
                        query={query}
                      />
                    )
                  })}
                </div>
              ) : (
                <div
                  class={css.emptyNotice}
                  id='blog-empty'
                >
                  <h3>No matching posts</h3>
                  <p>
                    Try a different category, topic, or search term.
                  </p>
                  <a
                    href='/blog'
                    class={css.actionGhost}
                  >
                    Clear filters
                  </a>
                </div>
              )}
            </div>
          </div>
        </Window>

        <Composer />
      </div>
    </Shell>
  )
}
