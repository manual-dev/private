import { sql } from '#database'

import { SOCIAL_CURRENT_USER_ID } from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function createSocialPost({ data }: ActionContext): Promise<void> {
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!text) {
    return
  }

  const [rows] = await sql<{ min_order: number }>`
    SELECT COALESCE(MIN(sort_order), 1) AS min_order FROM social_posts WHERE is_arrival = 0
  `
  const id = `p-${Date.now().toString(36)}`
  await sql`
    INSERT INTO social_posts (id, author_id, time_label, sort_order, is_arrival, pinned, text)
    VALUES (${id}, ${SOCIAL_CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.min_order ?? 1) - 1}, 0, 0, ${text})
  `
}
