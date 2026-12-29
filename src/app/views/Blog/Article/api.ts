import { sql } from '#database'

import { BLOG_CURRENT_USER_ID } from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleBlogLike({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await sql`UPDATE blog_posts SET likes = likes + 1 WHERE id = ${postId}`
}

export async function toggleBlogSave({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await sql`
    UPDATE blog_posts
    SET saved = CASE WHEN saved = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}

export async function submitBlogComment({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!postId || !text) {
    return
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM blog_comments WHERE post_id = ${postId}
  `
  const id = `bc-${Date.now().toString(36)}`
  await sql`
    INSERT INTO blog_comments (id, post_id, author_id, time_label, sort_order, text, likes)
    VALUES (${id}, ${postId}, ${BLOG_CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.max_order ?? 0) + 1}, ${text}, 0)
  `
}
