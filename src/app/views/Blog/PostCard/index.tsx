import { Icon } from '#ui'
import { AUTHORS, INITIAL_SERIES } from '../data.ts'
import type { BlogPost } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function PostRowCard({ post }: { post: BlogPost }) {
  const author = AUTHORS[post.authorId] ?? AUTHORS.maya
  const series = post.seriesId
    ? INITIAL_SERIES.find((s) => s.id === post.seriesId)
    : undefined

  return (
    <article class={css.row} data-post-card={post.id}>
      <button
        type='button'
        class={css.rowThumb}
        data-open-post={post.id}
        aria-label={`Read ${post.title}`}
      >
        <img
          src={post.image}
          alt={post.alt}
          referrerPolicy='no-referrer'
          loading='lazy'
        />
      </button>

      <div class={css.rowBody}>
        <div class={parentCss.meta}>
          <span class={parentCss.metaCat}>{post.category}</span>
          {series ? (
            <>
              <span class={parentCss.metaSep} aria-hidden='true'>
                ·
              </span>
              <span>
                {series.title} Pt {post.seriesPart ?? 1}
              </span>
            </>
          ) : null}
          <span class={parentCss.metaSep} aria-hidden='true'>
            ·
          </span>
          <time>{post.date}</time>
          <span class={parentCss.metaSep} aria-hidden='true'>
            ·
          </span>
          <span>{post.readMin} min read</span>
        </div>

        <h3 class={css.rowTitle}>
          <button type='button' data-open-post={post.id}>
            {post.title}
          </button>
        </h3>

        <p class={css.rowExcerpt}>{post.excerpt}</p>

        <div class={parentCss.cardFoot}>
          <button
            type='button'
            class={parentCss.authorBtn}
            data-pick-author={author.id}
          >
            <img
              src={author.avatar}
              alt=''
              referrerPolicy='no-referrer'
              class={`${parentCss.avatar} ${parentCss.xs} ${author.illustrated ? parentCss.illus : ''}`.trim()}
            />
            <span>{author.name}</span>
          </button>
          <span class={parentCss.footSpacer} />
          <span class={parentCss.stat}>
            <Icon name='heart' size={13} />
            {post.likes}
          </span>
          <span class={parentCss.stat}>
            <Icon name='chat-circle' size={13} />
            {post.comments.length}
          </span>
          <button
            type='button'
            class={`${parentCss.iconBtn} ${parentCss.sm}`}
            data-toggle-save={post.id}
            aria-pressed={post.saved ? 'true' : 'false'}
            aria-label={
              post.saved ? 'Remove bookmark' : 'Bookmark post'
            }
          >
            <Icon name='bookmark-simple' size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}
