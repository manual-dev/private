import { getContext } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'
import { Icon } from '#ui'
import { getCurrentUser } from '../../lib/auth.ts'
import { formatRelativeTime, formatShortDate, toMs } from '../../lib/format.ts'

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
  id: RecordId
  slug: string
  title: string
  excerpt?: string
  category?: BlogCategory
  author?: RecordId
  published_at?: string | Date
  created_at?: string | Date
  read_min?: number
  series?: RecordId | null
  series_part?: number | null
  featured?: boolean
  image?: string
  image_caption?: string | null
  alt?: string
  tags?: string[]
  likes?: number
  blocks?: BlogBlock[]
}

interface BlogAuthorRow {
  id: RecordId
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illustrated?: boolean
}

interface BlogSeriesRow {
  id: RecordId
  title: string
  description?: string
  sort_order?: number
}

interface BlogCommentRow {
  id: RecordId
  post: RecordId
  author: RecordId
  body: string
  likes?: number
  sort_order?: number
  created_at?: string | Date
}

interface BookmarkRow {
  out: RecordId
}

interface ReactionRow {
  out: RecordId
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

async function loadBlogData(sort: BlogSort = 'latest'): Promise<{
  authors: Record<string, BlogAuthor>
  posts: BlogPost[]
  series: BlogSeries[]
}> {
  const user = await getCurrentUser()
  const db = await getSession()

  const [authorRows, postRows, commentRows, seriesRows, bookmarkRows, reactionRows] =
    await db
      .query<
        [
          BlogAuthorRow[],
          BlogPostRow[],
          BlogCommentRow[],
          BlogSeriesRow[],
          BookmarkRow[],
          ReactionRow[]
        ]
      >(surql`
        SELECT id, name, handle, role, bio, avatar, illustrated FROM user;
        SELECT id, slug, title, excerpt, category, author, published_at, created_at,
               read_min, series, series_part, featured, image, image_caption,
               alt, tags, likes, blocks
        FROM blog_post
        ORDER BY published_at DESC, created_at DESC;
        SELECT id, post, author, body, likes, sort_order, created_at
        FROM blog_comment
        ORDER BY sort_order ASC, created_at ASC;
        SELECT id, title, description, sort_order FROM blog_series ORDER BY sort_order ASC;
        ${
          user
            ? surql`SELECT out FROM bookmarked WHERE in = $auth.id;`
            : surql`RETURN [];`
        }
        SELECT out FROM reacted WHERE record::tb(out) = 'blog_post' AND emoji = 'heart';
      `)
      .collect()

  const savedSet = new Set(
    (bookmarkRows ?? []).map((row) => idStr(row.out))
  )

  const heartCounts = new Map<string, number>()
  for (const row of reactionRows ?? []) {
    const outId = idStr(row.out)
    heartCounts.set(outId, (heartCounts.get(outId) ?? 0) + 1)
  }

  const authors: Record<string, BlogAuthor> = {}
  for (const row of authorRows ?? []) {
    const id = idStr(row.id)
    authors[id] = {
      id,
      name: row.name ?? '',
      handle: row.handle ?? '',
      role: row.role ?? '',
      bio: row.bio ?? '',
      avatar: row.avatar ?? '',
      illustrated: Boolean(row.illustrated)
    }
  }

  const commentsByPost = new Map<string, BlogComment[]>()
  for (const row of commentRows ?? []) {
    const pid = idStr(row.post)
    const list = commentsByPost.get(pid) ?? []
    list.push({
      id: idStr(row.id),
      authorId: idStr(row.author),
      time: formatRelativeTime(row.created_at),
      text: row.body ?? '',
      likes: Number(row.likes ?? 0)
    })
    commentsByPost.set(pid, list)
  }

  const postIdsBySeries = new Map<string, string[]>()
  const seriesOrderedPosts = [...(postRows ?? [])]
    .filter((row) => row.series)
    .sort((a, b) => Number(a.series_part ?? 0) - Number(b.series_part ?? 0))
  for (const row of seriesOrderedPosts) {
    if (!row.series) continue
    const sid = idStr(row.series)
    const list = postIdsBySeries.get(sid) ?? []
    list.push(idStr(row.id))
    postIdsBySeries.set(sid, list)
  }

  const series: BlogSeries[] = (seriesRows ?? []).map((row) => {
    const id = idStr(row.id)
    return {
      id,
      title: row.title,
      description: row.description ?? '',
      postIds: postIdsBySeries.get(id) ?? []
    }
  })

  const posts: BlogPost[] = (postRows ?? []).map((row) => {
    const id = idStr(row.id)
    return {
      id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt ?? '',
      category: (row.category ?? 'Engineering') as BlogCategory,
      authorId: idStr(row.author),
      date: formatShortDate(row.published_at ?? row.created_at),
      publishedAt: toMs(row.published_at ?? row.created_at),
      readMin: Number(row.read_min ?? 1),
      seriesId: row.series ? idStr(row.series) : undefined,
      seriesPart: row.series_part ?? undefined,
      featured: Boolean(row.featured),
      image: row.image ?? '',
      imageCaption: row.image_caption ?? undefined,
      alt: row.alt ?? '',
      tags: Array.isArray(row.tags) ? row.tags : [],
      saved: savedSet.has(id),
      likes: Number(row.likes ?? 0) + (heartCounts.get(id) ?? 0),
      blocks: Array.isArray(row.blocks) ? row.blocks : [],
      comments: commentsByPost.get(id) ?? []
    }
  })

  if (sort === 'popular') {
    posts.sort((a, b) => b.likes - a.likes || b.publishedAt - a.publishedAt)
  } else if (sort === 'discussed') {
    posts.sort(
      (a, b) =>
        b.comments.length - a.comments.length ||
        b.publishedAt - a.publishedAt
    )
  }

  return { authors, posts, series }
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
    const { authors, posts: ordered } = await loadBlogData('latest')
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

  const { authors, posts: allPosts, series: allSeries } =
    await loadBlogData(query.sort)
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
