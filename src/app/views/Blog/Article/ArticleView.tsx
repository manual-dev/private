import { Avatar, Form, Icon } from '#ui'

import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

type ArticleBlock =
  | { id: string; type: 'p'; text: string }
  | { id: string; type: 'h2'; text: string }
  | { id: string; type: 'quote'; text: string; cite?: string }
  | {
      id: string
      type: 'code'
      text: string
      filename?: string
      lang?: string
    }
  | { id: string; type: 'callout'; title: string; text: string }
  | { id: string; type: 'ul'; items: string[] }

interface ArticleAuthor {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illustrated?: boolean
}

interface ArticleComment {
  id: string
  authorId: string
  time: string
  text: string
}

export interface ArticlePost {
  id: string
  slug: string
  title: string
  excerpt: string
  category: string
  authorId: string
  date: string
  publishedAt: number
  readMin: number
  seriesId?: string
  image: string
  imageCaption?: string
  alt: string
  tags: string[]
  saved: boolean
  likes: number
  blocks: ArticleBlock[]
  comments: ArticleComment[]
}

function blogPostHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`
}

function getAdjacentPosts(
  postId: string,
  posts: ArticlePost[]
): { prev: ArticlePost | null; next: ArticlePost | null } {
  const index = posts.findIndex((p) => p.id === postId)
  if (index === -1) {
    return { prev: null, next: null }
  }
  return {
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null
  }
}

function getRelatedPosts(
  post: ArticlePost,
  posts: ArticlePost[],
  limit = 3
): ArticlePost[] {
  const tagSet = new Set(post.tags)
  return posts
    .filter((candidate) => candidate.id !== post.id)
    .map((candidate) => {
      let score = 0
      if (post.seriesId && candidate.seriesId === post.seriesId) {
        score += 4
      }
      if (candidate.category === post.category) {
        score += 2
      }
      for (const tag of candidate.tags) {
        if (tagSet.has(tag)) {
          score += 2
        }
      }
      return { candidate, score }
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.candidate.publishedAt - a.candidate.publishedAt
    )
    .slice(0, limit)
    .map((entry) => entry.candidate)
}

function renderBlock(block: ArticleBlock) {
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
      <div class={css.codeBlock}>
        {block.filename ? (
          <div class={css.codeHead}>
            <span>{block.filename}</span>
            <button
              type='button'
              class={css.codeCopy}
              data-copy-code={block.text}
            >
              <Icon
                name='copy'
                size={12}
              />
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
      <div class={css.callout}>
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

export function ArticleNotFound() {
  return (
    <div class={css.stage}>
      <div class={css.emptyNotice}>
        <h3>Post not found</h3>
        <p>This article may have been moved or unpublished.</p>
        <a
          href='/blog'
          class={css.actionGhost}
        >
          Back to all posts
        </a>
      </div>
    </div>
  )
}

export function ArticleView({
  post,
  authors,
  ordered
}: {
  post: ArticlePost
  authors: Record<string, ArticleAuthor>
  ordered: ArticlePost[]
}) {
  const author = authors[post.authorId] ?? Object.values(authors)[0]
  const { prev, next } = getAdjacentPosts(post.id, ordered)
  const related = getRelatedPosts(post, ordered, 3)

  return (
    <div
      class={css.stage}
      id='blog-view-article'
      onscroll={browser.syncArticleProgress}
    >
      <article
        class={css.articleWrap}
        id='blog-article-mount'
        onclick={browser.handleArticleClick}
      >
        <header class={css.artHeader}>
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

          <h1 class={css.artTitle}>{post.title}</h1>
          <p class={css.artSub}>{post.excerpt}</p>

          <div class={css.artByline}>
            <Avatar
              src={author.avatar}
              alt=''
              referrerPolicy='no-referrer'
              class={css.memberPortrait}
              data-illus={author.illustrated ? 'true' : undefined}
            />
            <div class={css.artBylineText}>
              <strong>{author.name}</strong>
              <span>
                {author.role} · {author.handle}
              </span>
            </div>
          </div>
        </header>

        <figure class={css.artFigure}>
          <img
            src={post.image}
            alt={post.alt}
            referrerPolicy='no-referrer'
          />
          {post.imageCaption ? (
            <figcaption>{post.imageCaption}</figcaption>
          ) : null}
        </figure>

        <div class={css.prose}>
          {post.blocks.map((block) => renderBlock(block))}
        </div>

        <div class={css.artTags}>
          {post.tags.map((tag) => (
            <a
              key={tag}
              href={`/blog?tag=${encodeURIComponent(tag)}`}
              class={css.tagLink}
            >
              #{tag}
            </a>
          ))}
        </div>

        <div class={css.artActions}>
          <button
            action={api.toggleBlogLike}
            data={{ postId: post.id }}
            class={css.actionGhost}
          >
            <Icon
              name='heart'
              size={14}
            />
            <span>{post.likes}</span>
          </button>
          <button
            action={api.toggleBlogSave}
            data={{ postId: post.id }}
            class={css.actionGhost}
            aria-pressed={post.saved ? 'true' : 'false'}
          >
            <Icon
              name='bookmark-simple'
              size={14}
            />
            <span>{post.saved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            type='button'
            class={css.actionGhost}
            data-copy-link={post.slug}
          >
            <Icon
              name='link'
              size={14}
            />
            <span>Copy link</span>
          </button>
        </div>

        <div class={css.authorCard}>
          <Avatar
            src={author.avatar}
            alt=''
            referrerPolicy='no-referrer'
            class={css.memberPortrait}
            data-size='lg'
            data-illus={author.illustrated ? 'true' : undefined}
          />
          <div class={css.authorCardBody}>
            <strong>{author.name}</strong>
            <p>{author.bio}</p>
          </div>
          <a
            href={`/blog?author=${encodeURIComponent(author.id)}`}
            class={css.actionGhost}
          >
            More posts
          </a>
        </div>

        {prev || next ? (
          <nav
            class={css.adjacent}
            aria-label='Adjacent posts'
          >
            {prev ? (
              <a
                href={blogPostHref(prev.slug)}
                class={css.adjBtn}
              >
                <span>
                  <Icon
                    name='arrow-left'
                    size={12}
                  />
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
                class={css.adjBtn}
                data-dir='next'
              >
                <span>
                  Next
                  <Icon
                    name='arrow-right'
                    size={12}
                  />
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
                  class={css.relCard}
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
          <Form
            action={api.submitBlogComment}
            class={css.commentForm}
            id='blog-comment-form'
          >
            <input
              type='hidden'
              name='postId'
              value={post.id}
            />
            <textarea
              id='blog-comment-input'
              name='text'
              placeholder='Add a thoughtful comment…'
              required
            />
            <div class={css.commentFormFoot}>
              <button
                type='submit'
                class={css.actionPrimary}
              >
                Post comment
              </button>
            </div>
          </Form>

          <div class={css.commentList}>
            {post.comments.map((comment) => {
              const commenter =
                authors[comment.authorId] ?? Object.values(authors)[0]

              return (
                <div
                  key={comment.id}
                  class={css.commentRow}
                >
                  <Avatar
                    src={commenter.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.memberPortrait}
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
  )
}
