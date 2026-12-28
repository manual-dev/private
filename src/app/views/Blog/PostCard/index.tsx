import { Icon } from '#ui'

import { getBlogAuthors, getBlogSeries } from '../queries.ts'
import { blogPostHref, buildBlogHref } from '../query.ts'
import * as css from './style.css'

import type { BlogPost } from '../types.ts'
import type { BlogQueryState } from '../query.ts'

export async function PostRowCard({
  post,
  query
}: {
  post: BlogPost
  query?: BlogQueryState
}) {
  const [authors, allSeries] = await Promise.all([
    getBlogAuthors(),
    getBlogSeries()
  ])
  const author = authors[post.authorId] ?? Object.values(authors)[0]
  const series = post.seriesId
    ? allSeries.find((entry) => entry.id === post.seriesId)
    : undefined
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

        <h3 class={css.rowTitle}>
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
            type='button'
            class={css.iconBtn}
            data-size='sm'
            data-toggle-save={post.id}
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
