import { sql } from '#database'

import type {
  BlogAuthor,
  BlogBlock,
  BlogCategory,
  BlogComment,
  BlogPost,
  BlogSeries,
  BlogSort
} from './types.ts'

export const BLOG_CURRENT_USER_ID = 'nina'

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

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export async function getBlogAuthors(): Promise<Record<string, BlogAuthor>> {
  const [rows, err] = await sql<BlogAuthorRow>`SELECT * FROM blog_authors`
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

export async function getBlogSeries(): Promise<BlogSeries[]> {
  const [seriesRes, postRes] = await Promise.all([
    sql<BlogSeriesRow>`SELECT * FROM blog_series ORDER BY sort_order ASC`,
    sql<{ id: string; series_id: string | null; series_part: number | null }>`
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

export async function getBlogPosts(
  sort: BlogSort = 'latest'
): Promise<BlogPost[]> {
  const [postRes, commentRes] = await Promise.all([
    sort === 'popular'
      ? sql<BlogPostRow>`
          SELECT * FROM blog_posts
          ORDER BY likes DESC, published_at DESC
        `
      : sort === 'discussed'
        ? sql<BlogPostRow>`
            SELECT p.* FROM blog_posts p
            ORDER BY (
              SELECT COUNT(*) FROM blog_comments c WHERE c.post_id = p.id
            ) DESC, p.published_at DESC
          `
        : sql<BlogPostRow>`
            SELECT * FROM blog_posts
            ORDER BY published_at DESC
          `,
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
