import { Icon } from '#ui'
import * as blogData from '../data.ts'
import type { BlogAuthor, BlogPost } from '../data.ts'
import * as heroBrowser from './browser.ts'
import * as css from './style.css'

export function Hero({
  lead,
  leadAuthor,
  secondary
}: {
  lead: BlogPost
  leadAuthor: BlogAuthor
  secondary: BlogPost[]
}) {
  return (
    <div id='blog-hero-slot' onclick={heroBrowser.handleClick}>
      <section class={css.featured} aria-label='Featured post'>
        <button
          type='button'
          class={css.leadMedia}
          data-open-post={lead.id}
          aria-label={`Read ${lead.title}`}
        >
          <img
            src={lead.image}
            alt={lead.alt}
            referrerPolicy='no-referrer'
          />
        </button>

        <div class={css.leadBody}>
          <div class={css.meta}>
            <span class={css.metaCat}>
              Featured · {lead.category}
            </span>
            <span class={css.metaSep} aria-hidden='true'>
              ·
            </span>
            <time>{lead.date}</time>
            <span class={css.metaSep} aria-hidden='true'>
              ·
            </span>
            <span>{lead.readMin} min read</span>
          </div>

          <h1 class={css.leadTitle}>
            <button type='button' data-open-post={lead.id}>
              {lead.title}
            </button>
          </h1>

          <p class={css.leadExcerpt}>{lead.excerpt}</p>

          <div class={css.cardFoot}>
            <button
              type='button'
              class={css.authorBtn}
              data-pick-author={leadAuthor.id}
            >
              <img
                src={leadAuthor.avatar}
                alt=''
                referrerPolicy='no-referrer'
                class={css.avatar}
                data-size='xs'
                data-illus={leadAuthor.illustrated ? 'true' : undefined}
              />
              <span>{leadAuthor.name}</span>
            </button>
            <span class={css.footSpacer} />
            <span class={css.stat}>
              <Icon name='heart' size={13} />
              {lead.likes}
            </span>
            <span class={css.stat}>
              <Icon name='chat-circle' size={13} />
              {lead.comments.length}
            </span>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              data-toggle-save={lead.id}
              aria-pressed={lead.saved ? 'true' : 'false'}
              aria-label={
                lead.saved ? 'Remove bookmark' : 'Bookmark post'
              }
            >
              <Icon name='bookmark-simple' size={15} />
            </button>
          </div>
        </div>
      </section>

      <section class={css.secondary} aria-label='Recent highlights'>
        {secondary.map((post) => {
          const author = blogData.AUTHORS[post.authorId] ?? blogData.AUTHORS.maya
          return (
            <article key={post.id} class={css.secCard}>
              <button
                type='button'
                class={css.secMedia}
                data-open-post={post.id}
                aria-label={`Read ${post.title}`}
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  referrerPolicy='no-referrer'
                />
              </button>
              <div class={css.meta}>
                <span class={css.metaCat}>{post.category}</span>
                <span class={css.metaSep} aria-hidden='true'>
                  ·
                </span>
                <time>{post.date}</time>
                <span class={css.metaSep} aria-hidden='true'>
                  ·
                </span>
                <span>{post.readMin} min read</span>
              </div>
              <h2 class={css.secTitle}>
                <button type='button' data-open-post={post.id}>
                  {post.title}
                </button>
              </h2>
              <p class={css.secExcerpt}>{post.excerpt}</p>
              <div class={css.cardFoot}>
                <button
                  type='button'
                  class={css.authorBtn}
                  data-pick-author={author.id}
                >
                  <img
                    src={author.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.avatar}
                    data-size='xs'
                    data-illus={author.illustrated ? 'true' : undefined}
                  />
                  <span>{author.name}</span>
                </button>
                <span class={css.footSpacer} />
                <span class={css.stat}>
                  <Icon name='heart' size={13} />
                  {post.likes}
                </span>
                <button
                  type='button'
                  class={css.iconBtn}
                  data-size='sm'
                  data-toggle-save={post.id}
                  aria-pressed={post.saved ? 'true' : 'false'}
                  aria-label={
                    post.saved ? 'Remove bookmark' : 'Bookmark post'
                  }
                >
                  <Icon name='bookmark-simple' size={15} />
                </button>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
