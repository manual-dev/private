import { sql } from '#database'

import { SOCIAL_CURRENT_USER_ID } from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleSocialLike({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) return
  await sql`
    UPDATE social_posts
    SET likes = CASE WHEN liked = 1 THEN MAX(0, likes - 1) ELSE likes + 1 END,
        liked = CASE WHEN liked = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}

export async function toggleSocialSave({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) return
  await sql`
    UPDATE social_posts
    SET saved = CASE WHEN saved = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}

export async function toggleSocialRepost({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) return
  await sql`
    UPDATE social_posts
    SET reposts = CASE WHEN reposted = 1 THEN MAX(0, reposts - 1) ELSE reposts + 1 END,
        reposted = CASE WHEN reposted = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}

export async function submitSocialReply({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!postId || !text) return

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM social_replies WHERE post_id = ${postId}
  `
  const id = `r-${Date.now().toString(36)}`
  await sql`
    INSERT INTO social_replies (id, post_id, author_id, time_label, sort_order, text)
    VALUES (${id}, ${postId}, ${SOCIAL_CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.max_order ?? 0) + 1}, ${text})
  `
}

export async function voteSocialPoll({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId.trim() : ''
  const optionId = typeof data.optionId === 'string' ? data.optionId.trim() : ''
  if (!postId || !optionId) {
    return
  }

  const [rows] = await sql<{ poll_json: string | null }>`
    SELECT poll_json FROM social_posts WHERE id = ${postId} LIMIT 1
  `
  const raw = rows?.[0]?.poll_json
  if (!raw) {
    return
  }

  try {
    const poll = JSON.parse(raw) as {
      question: string
      closesIn: string
      options: Array<{ id: string; label: string; votes: number }>
    }
    const nextOptions = poll.options.map((opt) =>
      opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
    )
    await sql`
      UPDATE social_posts
      SET poll_json = ${JSON.stringify({ ...poll, options: nextOptions })}
      WHERE id = ${postId}
    `
  } catch {
    // Ignore malformed poll payload.
  }
}
