import { sql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

export async function submitSocialReply({
  data
}: ActionContext): Promise<void> {
  const postId =
    typeof data.postId === 'string' ? data.postId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!postId || !text) {
    return
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM social_replies WHERE post_id = ${postId}
  `
  const id = `r-${Date.now().toString(36)}`
  await sql`
    INSERT INTO social_replies (id, post_id, author_id, time_label, sort_order, text)
    VALUES (${id}, ${postId}, ${CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.max_order ?? 0) + 1}, ${text})
  `
}
