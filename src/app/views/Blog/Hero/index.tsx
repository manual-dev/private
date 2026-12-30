import { Avatar, Icon } from '#ui'

import * as api from './api.ts'
import * as css from './style.css'

import type { HeroAuthor } from './api.ts'

interface HeroPost {
  id: string
  slug: string
  title: string
  excerpt: string
  category: string
  authorId: string
  date: string
  readMin: number
  image: string
  alt: string
  saved: boolean
  likes: number
  comments: unknown[]
}

interface HeroQueryState {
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
  query: HeroQueryState,
  overrides: Partial<HeroQueryState> = {}
): string {
  const next: HeroQueryState = { ...query, ...overrides }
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

export async function Hero({
  lead,
  leadAuthor,
  secondary,
  query
}: {
  lead: HeroPost
  leadAuthor: HeroAuthor
  secondary: HeroPost[]
  query: HeroQueryState
}) {
  const authors = await api.getBlogAuthors()
  const leadHref = blogPostHref(lead.slug)

  return (
    <div id='blog-hero-slot'>
      <section
        class={css.featured}
        aria-label='Featured post'
      >
        <a
          href={leadHref}
          class={css.leadMedia}
          aria-label={`Read ${lead.title}`}
        >
          <img
            src={lead.image}
            alt={lead.alt}
            referrerPolicy='no-referrer'
          />
        </a>

        <div class={css.leadBody}>
          <div class={css.meta}>
            <span class={css.metaCat}>
              Featured · {lead.category}
            </span>
            <span
              class={css.metaSep}
              aria-hidden='true'
            >
              ·
            </span>
            <time>{lead.date}</time>
            <span
              class={css.metaSep}
              aria-hidden='true'
            >
              ·
            </span>
            <span>{lead.readMin} min read</span>
          </div>

          <h1 class={css.leadTitle}>
            <a href={leadHref}>{lead.title}</a>
          </h1>

          <p class={css.leadExcerpt}>{lead.excerpt}</p>

          <div class={css.cardFoot}>
            <a
              href={buildBlogHref(query, { author: leadAuthor.id })}
              class={css.authorBtn}
            >
              <Avatar
                src={leadAuthor.avatar}
                alt=''
                referrerPolicy='no-referrer'
                class={css.memberPortrait}
                data-size='xs'
                data-illus={
                  leadAuthor.illustrated ? 'true' : undefined
                }
              />
              <span>{leadAuthor.name}</span>
            </a>
            <span class={css.footSpacer} />
            <span class={css.stat}>
              <Icon
                name='heart'
                size={13}
              />
              {lead.likes}
            </span>
            <span class={css.stat}>
              <Icon
                name='chat-circle'
                size={13}
              />
              {lead.comments.length}
            </span>
            <button
              action={api.toggleBlogSave}
              data={{ postId: lead.id }}
              class={css.actionIcon}
              data-size='sm'
              aria-pressed={lead.saved ? 'true' : 'false'}
              aria-label={
                lead.saved ? 'Remove bookmark' : 'Bookmark post'
              }
            >
              <Icon
                name='bookmark-simple'
                size={15}
              />
            </button>
          </div>
        </div>
      </section>

      <section
        class={css.secondary}
        aria-label='Recent highlights'
      >
        {secondary.map((post) => {
          const author =
            authors[post.authorId] ?? Object.values(authors)[0]
          const href = blogPostHref(post.slug)

          return (
            <article
              key={post.id}
              class={css.secCard}
            >
              <a
                href={href}
                class={css.secMedia}
                aria-label={`Read ${post.title}`}
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  referrerPolicy='no-referrer'
                />
              </a>
              <div class={css.meta}>
                <span class={css.metaCat}>{post.category}</span>
                <span
                  class={css.metaSep}
                  aria-hidden='true'
                >
                  ·
                </span>
                <time>{post.date}</time>
                <span
                  class={css.metaSep}
                  aria-hidden='true'
                >
                  ·
                </span>
                <span>{post.readMin} min read</span>
              </div>
              <h2 class={css.secTitle}>
                <a href={href}>{post.title}</a>
              </h2>
              <p class={css.secExcerpt}>{post.excerpt}</p>
              <div class={css.cardFoot}>
                <a
                  href={buildBlogHref(query, { author: author.id })}
                  class={css.authorBtn}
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
                  <span>{author.name}</span>
                </a>
                <span class={css.footSpacer} />
                <span class={css.stat}>
                  <Icon
                    name='heart'
                    size={13}
                  />
                  {post.likes}
                </span>
                <button
                  action={api.toggleBlogSave}
                  data={{ postId: post.id }}
                  class={css.actionIcon}
                  data-size='sm'
                  aria-pressed={post.saved ? 'true' : 'false'}
                  aria-label={
                    post.saved ? 'Remove bookmark' : 'Bookmark post'
                  }
                >
                  <Icon
                    name='bookmark-simple'
                    size={15}
                  />
                </button>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
