import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

export interface ComposerMember {
  id: string
  name: string
  avatar: string
  online: boolean
  illustrated: boolean
}

export async function getCurrentSocialUser(): Promise<ComposerMember | undefined> {
  const [rows, err] = await sql<{
    id: string
    name: string
    avatar: string
    online: number
    illustrated: number
  }>`
    SELECT id, name, avatar, online, illustrated
    FROM social_members
    WHERE id = ${CURRENT_USER_ID}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  const row = rows[0]
  if (!row) {
    return undefined
  }
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    online: row.online === 1,
    illustrated: row.illustrated === 1
  }
}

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
    VALUES (${id}, ${CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.min_order ?? 1) - 1}, 0, 0, ${text})
  `
}
