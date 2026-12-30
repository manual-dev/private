import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function submitSocialReply({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId =
    typeof data.postId === 'string' ? idStr(data.postId.trim()) : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!postId || !text) return

  const db = await getSession()
  const postRec = new RecordId('social_post', postId)
  const [rows] = await db
    .query<[Array<{ sort_order?: number }>]>(surql`
      SELECT sort_order FROM social_reply
      WHERE post = ${postRec}
      ORDER BY sort_order DESC
      LIMIT 1
    `)
    .collect()
  const nextOrder = Number(rows?.[0]?.sort_order ?? 0) + 1
  const replyRec = new RecordId('social_reply', `r-${Date.now().toString(36)}`)
  await db
    .query(surql`
      CREATE ${replyRec} CONTENT {
        post: ${postRec},
        author: ${new RecordId('user', user.id)},
        sort_order: ${nextOrder},
        body: ${text},
        created_at: time::now()
      }
    `)
    .collect()
}
