import { RecordId, getSession, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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
  const user = await getCurrentUser()
  if (!user) return undefined
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    online: user.online,
    illustrated: user.illustrated
  }
}

export async function createSocialPost({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!text) return

  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ sort_order?: number }>]>(surql`
      SELECT sort_order FROM social_post
      WHERE is_arrival = false
      ORDER BY sort_order ASC
      LIMIT 1
    `)
    .collect()
  const nextOrder = Number(rows?.[0]?.sort_order ?? 1) - 1
  const postRec = new RecordId('social_post', `p-${Date.now().toString(36)}`)
  await db
    .query(surql`
      CREATE ${postRec} CONTENT {
        author: ${new RecordId('user', user.id)},
        sort_order: ${nextOrder},
        is_arrival: false,
        pinned: false,
        body: ${text},
        likes: 0,
        reposts: 0,
        reply_count: 0,
        created_at: time::now()
      }
    `)
    .collect()
}
