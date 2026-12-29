import { Form, Icon } from '#ui'

import { submitBlogComment, toggleBlogLike, toggleBlogSave } from './api.ts'
import * as articleBrowser from './browser.ts'
import * as articleCss from './style.css'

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
        b.score - a.score || b.candidate.publishedAt - a.candidate.publishedAt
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

export function ArticleNotFound() {
  return (
    <div class={articleCss.stage}>
      <div class={articleCss.empty}>
        <h3>Post not found</h3>
        <p>This article may have been moved or unpublished.</p>
        <a href='/blog' class={articleCss.ghostBtn}>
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
      class={articleCss.stage}
      id='blog-view-article'
      data-vt-scroll='blog-article-scroll'
      onscroll={articleBrowser.syncArticleProgress}
    >
      <article
        class={articleCss.articleWrap}
        id='blog-article-mount'
        onclick={articleBrowser.handleArticleClick}
      >
        <header class={articleCss.artHeader}>
          <div class={articleCss.meta}>
            <span class={articleCss.metaCat}>{post.category}</span>
            <span class={articleCss.metaSep} aria-hidden='true'>
              ·
            </span>
            <time>{post.date}</time>
            <span class={articleCss.metaSep} aria-hidden='true'>
              ·
            </span>
            <span>{post.readMin} min read</span>
          </div>

          <h1 class={articleCss.artTitle} data-vt-title={`blog:${post.slug}`}>
            {post.title}
          </h1>
          <p class={articleCss.artSub}>{post.excerpt}</p>

          <div class={articleCss.artByline}>
            <img
              src={author.avatar}
              alt=''
              referrerPolicy='no-referrer'
              class={articleCss.avatar}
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
            data-vt-media={`blog:${post.slug}`}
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
            action={toggleBlogLike}
            data={{ postId: post.id }}
            class={articleCss.ghostBtn}
          >
            <Icon name='heart' size={14} />
            <span>{post.likes}</span>
          </button>
          <button
            action={toggleBlogSave}
            data={{ postId: post.id }}
            class={articleCss.ghostBtn}
            aria-pressed={post.saved ? 'true' : 'false'}
          >
            <Icon name='bookmark-simple' size={14} />
            <span>{post.saved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            type='button'
            class={articleCss.ghostBtn}
            data-copy-link={post.slug}
          >
            <Icon name='link' size={14} />
            <span>Copy link</span>
          </button>
        </div>

        <div class={articleCss.authorCard}>
          <img
            src={author.avatar}
            alt=''
            referrerPolicy='no-referrer'
            class={articleCss.avatar}
            data-size='lg'
            data-illus={author.illustrated ? 'true' : undefined}
          />
          <div class={articleCss.authorCardBody}>
            <strong>{author.name}</strong>
            <p>{author.bio}</p>
          </div>
          <a
            href={`/blog?author=${encodeURIComponent(author.id)}`}
            class={articleCss.ghostBtn}
          >
            More posts
          </a>
        </div>

        {prev || next ? (
          <nav class={articleCss.adjacent} aria-label='Adjacent posts'>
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
          <section class={articleCss.related}>
            <h2 class={articleCss.sectionTitle}>Related posts</h2>
            <div class={articleCss.relatedGrid}>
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

        <section class={articleCss.comments}>
          <h2 class={articleCss.sectionTitle}>
            Discussion ({post.comments.length})
          </h2>
          <Form
            action={submitBlogComment}
            class={articleCss.commentForm}
            id='blog-comment-form'
          >
            <input type='hidden' name='postId' value={post.id} />
            <textarea
              id='blog-comment-input'
              name='text'
              placeholder='Add a thoughtful comment…'
              required
            />
            <div class={articleCss.commentFormFoot}>
              <button type='submit' class={articleCss.primaryBtn}>
                Post comment
              </button>
            </div>
          </Form>

          <div class={articleCss.commentList}>
            {post.comments.map((comment) => {
              const commenter =
                authors[comment.authorId] ?? Object.values(authors)[0]

              return (
                <div key={comment.id} class={articleCss.commentRow}>
                  <img
                    src={commenter.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={articleCss.avatar}
                    data-illus={
                      commenter.illustrated ? 'true' : undefined
                    }
                  />
                  <div class={articleCss.commentBody}>
                    <div class={articleCss.commentHead}>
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
