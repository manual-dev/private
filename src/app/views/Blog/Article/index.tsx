import { getContext } from '#context'
import { Icon } from '#ui'

import Shell from '../../Shell/index.tsx'
import { Window, WindowContext } from '../../Window/index.tsx'
import { Aside } from '../Aside/index.tsx'
import * as browser from '../browser.ts'
import { Composer } from '../Composer/index.tsx'
import {
  AUTHORS,
  INITIAL_POSTS,
  getAdjacentPosts,
  getRelatedPosts,
  getTagCounts,
  serializeInitialData,
  sortPosts
} from '../data.ts'
import { blogPostHref, parseBlogQuery } from '../query.ts'
import * as css from '../style.css'
import { Topbar } from '../Topbar/index.tsx'
import * as articleCss from './style.css'

import type { BlogBlock } from '../data.ts'

export const route = '/blog/:slug'

function renderBlock(block: BlogBlock) {
  if (block.type === 'h2') {
    return <h2 id={block.id}>{block.text}</h2>
  }

  if (block.type === 'quote') {
    return (
      <blockquote>
        {block.text}
        {block.cite ? <cite>— {block.cite}</cite> : null}
      </blockquote>
    )
  }

  if (block.type === 'code') {
    return (
      <div class={articleCss.codeBlock}>
        {block.filename ? (
          <div class={articleCss.codeHead}>
            <span>{block.filename}</span>
            <button
              type='button'
              class={articleCss.codeCopy}
              data-copy-code={block.text}
            >
              <Icon name='copy' size={12} />
              <span>Copy</span>
            </button>
          </div>
        ) : null}
        <pre>
          <code>{block.text}</code>
        </pre>
      </div>
    )
  }

  if (block.type === 'callout') {
    return (
      <div class={articleCss.callout}>
        <strong>{block.title}</strong>
        <span>{block.text}</span>
      </div>
    )
  }

  if (block.type === 'ul') {
    return (
      <ul>
        {block.items.map((item) => (
          <li>{item}</li>
        ))}
      </ul>
    )
  }

  return <p>{block.text}</p>
}

export function BlogArticleView() {
  const ctx = getContext()
  const query = parseBlogQuery()
  const slug = ctx.params.slug ?? ''
  const ordered = sortPosts(INITIAL_POSTS, 'latest')
  const savedPosts = ordered.filter((post) => post.saved)
  const tagCounts = getTagCounts(ordered)
  const writers = Object.values(AUTHORS).filter((author) =>
    ordered.some((post) => post.authorId === author.id)
  )
  const post = ordered.find((entry) => entry.slug === slug)

  if (!post) {
    ctx.statusCode = 404

    return (
      <Shell>
        <div
          class={css.root}
          id='blog'
          data-view='article'
          data-init={serializeInitialData()}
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
                  ordered={ordered}
                  savedPosts={savedPosts}
                  tagCounts={tagCounts}
                  writers={writers}
                  mode='index'
                  query={query}
                />
              </WindowContext>
            }
          >
            <div class={css.stage}>
              <div class={css.empty}>
                <h3>Post not found</h3>
                <p>This article may have been moved or unpublished.</p>
                <a href='/blog' class={css.ghostBtn}>
                  Back to all posts
                </a>
              </div>
            </div>
          </Window>
        </div>
      </Shell>
    )
  }

  const author = AUTHORS[post.authorId] ?? AUTHORS.maya
  const { prev, next } = getAdjacentPosts(post.id, ordered)
  const related = getRelatedPosts(post, ordered, 3)

  return (
    <Shell>
      <div
        class={css.root}
        id='blog'
        data-view='article'
        data-slug={post.slug}
        data-init={serializeInitialData()}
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
                ordered={ordered}
                savedPosts={savedPosts}
                tagCounts={tagCounts}
                writers={writers}
                mode='article'
                query={query}
                activePost={post}
              />
            </WindowContext>
          }
        >
          <div
            class={css.stage}
            id='blog-view-article'
            onscroll={browser.syncArticleProgress}
          >
            <article
              class={css.articleWrap}
              id='blog-article-mount'
              onclick={browser.handleClick}
              onsubmit={browser.handleSubmit}
            >
              <header class={articleCss.artHeader}>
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

                <h1 class={articleCss.artTitle}>{post.title}</h1>
                <p class={articleCss.artSub}>{post.excerpt}</p>

                <div class={articleCss.artByline}>
                  <img
                    src={author.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.avatar}
                    data-illus={author.illustrated ? 'true' : undefined}
                  />
                  <div class={articleCss.artBylineText}>
                    <strong>{author.name}</strong>
                    <span>
                      {author.role} · {author.handle}
                    </span>
                  </div>
                </div>
              </header>

              <figure class={articleCss.artFigure}>
                <img
                  src={post.image}
                  alt={post.alt}
                  referrerPolicy='no-referrer'
                />
                {post.imageCaption ? (
                  <figcaption>{post.imageCaption}</figcaption>
                ) : null}
              </figure>

              <div class={articleCss.prose}>
                {post.blocks.map((block) => renderBlock(block))}
              </div>

              <div class={articleCss.artTags}>
                {post.tags.map((tag) => (
                  <a
                    key={tag}
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    class={articleCss.tagLink}
                  >
                    #{tag}
                  </a>
                ))}
              </div>

              <div class={articleCss.artActions}>
                <button
                  type='button'
                  class={css.ghostBtn}
                  data-like-post={post.id}
                >
                  <Icon name='heart' size={14} />
                  <span>{post.likes}</span>
                </button>
                <button
                  type='button'
                  class={css.ghostBtn}
                  data-toggle-save={post.id}
                  aria-pressed={post.saved ? 'true' : 'false'}
                >
                  <Icon name='bookmark-simple' size={14} />
                  <span>{post.saved ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type='button'
                  class={css.ghostBtn}
                  data-copy-link={post.slug}
                >
                  <Icon name='link' size={14} />
                  <span>Copy link</span>
                </button>
              </div>

              <div class={css.authorCard}>
                <img
                  src={author.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={css.avatar}
                  data-size='lg'
                  data-illus={author.illustrated ? 'true' : undefined}
                />
                <div class={css.authorCardBody}>
                  <strong>{author.name}</strong>
                  <p>{author.bio}</p>
                </div>
                <a
                  href={`/blog?author=${encodeURIComponent(author.id)}`}
                  class={css.ghostBtn}
                >
                  More posts
                </a>
              </div>

              {prev || next ? (
                <nav class={css.adjacent} aria-label='Adjacent posts'>
                  {prev ? (
                    <a
                      href={blogPostHref(prev.slug)}
                      class={articleCss.adjBtn}
                    >
                      <span>
                        <Icon name='arrow-left' size={12} />
                        Previous
                      </span>
                      <strong>{prev.title}</strong>
                    </a>
                  ) : (
                    <div />
                  )}
                  {next ? (
                    <a
                      href={blogPostHref(next.slug)}
                      class={articleCss.adjBtn}
                      data-dir='next'
                    >
                      <span>
                        Next
                        <Icon name='arrow-right' size={12} />
                      </span>
                      <strong>{next.title}</strong>
                    </a>
                  ) : null}
                </nav>
              ) : null}

              {related.length > 0 ? (
                <section class={css.related}>
                  <h2 class={css.sectionTitle}>Related posts</h2>
                  <div class={css.relatedGrid}>
                    {related.map((entry) => (
                      <a
                        key={entry.id}
                        href={blogPostHref(entry.slug)}
                        class={articleCss.relCard}
                      >
                        <img
                          src={entry.image}
                          alt={entry.alt}
                          referrerPolicy='no-referrer'
                          loading='lazy'
                        />
                        <strong>{entry.title}</strong>
                        <span>
                          {entry.category} · {entry.readMin} min
                        </span>
                      </a>
                    ))}
                  </div>
                </section>
              ) : null}

              <section class={css.comments}>
                <h2 class={css.sectionTitle}>
                  Discussion ({post.comments.length})
                </h2>
                <form class={css.commentForm} id='blog-comment-form'>
                  <textarea
                    id='blog-comment-input'
                    placeholder='Add a thoughtful comment…'
                  />
                  <div class={css.commentFormFoot}>
                    <button type='submit' class={css.primaryBtn}>
                      Post comment
                    </button>
                  </div>
                </form>

                <div class={css.commentList}>
                  {post.comments.map((comment) => {
                    const commenter =
                      AUTHORS[comment.authorId] ?? AUTHORS.maya

                    return (
                      <div key={comment.id} class={css.commentRow}>
                        <img
                          src={commenter.avatar}
                          alt=''
                          referrerPolicy='no-referrer'
                          class={css.avatar}
                          data-illus={
                            commenter.illustrated ? 'true' : undefined
                          }
                        />
                        <div class={css.commentBody}>
                          <div class={css.commentHead}>
                            <strong>{commenter.name}</strong>
                            <span>·</span>
                            <span>{comment.time}</span>
                          </div>
                          <p>{comment.text}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            </article>
          </div>
        </Window>

        <Composer />
      </div>
    </Shell>
  )
}

export default BlogArticleView
