import { rawId, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

export interface ComposerMember {
  id: string
  name: string
  avatar: string
  online: boolean
  illustrated: boolean
}

export async function getCurrentSocialUser(): Promise<
  ComposerMember | undefined
> {
  const [rows, err] = await surql<{
    id: string
    name: string
    avatar: string
    online?: boolean | number
    illustrated?: boolean | number
  }>`
    SELECT id, name, avatar, online, illustrated
    FROM type::record('user', ${CURRENT_USER_ID})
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
    id: rawId(row.id),
    name: row.name,
    avatar: row.avatar,
    online: Boolean(row.online),
    illustrated: Boolean(row.illustrated)
  }
}

export async function createSocialPost({
  data
}: ActionContext): Promise<void> {
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!text) {
    return
  }

  const [rows] = await surql<{ sort_order?: number }>`
    SELECT sort_order FROM social_post
    WHERE is_arrival = false OR is_arrival = 0
    ORDER BY sort_order ASC
    LIMIT 1
  `
  const nextOrder = (rows?.[0]?.sort_order ?? 1) - 1
  const id = `p-${Date.now().toString(36)}`
  await surql`
    CREATE type::record('social_post', ${id}) CONTENT {
      author_id: ${CURRENT_USER_ID},
      author: type::record('user', ${CURRENT_USER_ID}),
      time_label: 'Just now',
      sort_order: ${nextOrder},
      is_arrival: false,
      pinned: false,
      text: ${text},
      body: ${text},
      likes: 0,
      reposts: 0,
      liked: false,
      reposted: false,
      saved: false,
      created_at: time::unix(time::now())
    }
  `
}
