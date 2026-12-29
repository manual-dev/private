import { Icon } from '#ui'

import { toggleBlogSave } from './api.ts'
import * as css from './style.css'

interface PostCardQueryState {
  filter: string
  tag: string | null
  series: string | null
  author: string | null
  sort: string
  q: string
  layout: string
}

interface PostCardAuthor {
  id: string
  name: string
  avatar: string
  illustrated?: boolean
}

interface PostCardSeries {
  title: string
}

interface PostCardPost {
  id: string
  slug: string
  title: string
  excerpt: string
  category: string
  date: string
  readMin: number
  seriesPart?: number
  image: string
  alt: string
  saved: boolean
  likes: number
  comments: unknown[]
}

function blogPostHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`
}

function buildBlogHref(
  query: PostCardQueryState,
  overrides: Partial<PostCardQueryState> = {}
): string {
  const next: PostCardQueryState = { ...query, ...overrides }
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

export function PostRowCard({
  post,
  author,
  series,
  query
}: {
  post: PostCardPost
  author: PostCardAuthor
  series?: PostCardSeries
  query?: PostCardQueryState
}) {
  const href = blogPostHref(post.slug)
  const authorHref = query
    ? buildBlogHref(query, { author: author.id })
    : `/blog?author=${encodeURIComponent(author.id)}`

  return (
    <article class={css.row} data-post-card={post.id}>
      <a
        href={href}
        class={css.rowThumb}
        aria-label={`Read ${post.title}`}
      >
        <img
          src={post.image}
          alt={post.alt}
          data-vt-media={`blog:${post.slug}`}
          referrerPolicy='no-referrer'
          loading='lazy'
        />
      </a>

      <div class={css.rowBody}>
        <div class={css.meta}>
          <span class={css.metaCat}>{post.category}</span>
          {series ? (
            <>
              <span class={css.metaSep} aria-hidden='true'>
                ·
              </span>
              <span>
                {series.title} Pt {post.seriesPart ?? 1}
              </span>
            </>
          ) : null}
          <span class={css.metaSep} aria-hidden='true'>
            ·
          </span>
          <time>{post.date}</time>
          <span class={css.metaSep} aria-hidden='true'>
            ·
          </span>
          <span>{post.readMin} min read</span>
        </div>

        <h3 class={css.rowTitle} data-vt-title={`blog:${post.slug}`}>
          <a href={href}>{post.title}</a>
        </h3>

        <p class={css.rowExcerpt}>{post.excerpt}</p>

        <div class={css.cardFoot}>
          <a href={authorHref} class={css.authorBtn}>
            <img
              src={author.avatar}
              alt=''
              referrerPolicy='no-referrer'
              class={css.avatar}
              data-size='xs'
              data-illus={author.illustrated ? 'true' : undefined}
            />
            <span>{author.name}</span>
          </a>
          <span class={css.footSpacer} />
          <span class={css.stat}>
            <Icon name='heart' size={13} />
            {post.likes}
          </span>
          <span class={css.stat}>
            <Icon name='chat-circle' size={13} />
            {post.comments.length}
          </span>
          <button
            action={toggleBlogSave}
            data={{ postId: post.id }}
            class={css.iconBtn}
            data-size='sm'
            aria-pressed={post.saved ? 'true' : 'false'}
            aria-label={post.saved ? 'Remove bookmark' : 'Bookmark post'}
          >
            <Icon name='bookmark-simple' size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}
