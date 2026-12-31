import { RecordId, getOrm, idStr, time } from '#db'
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

  const db = await getOrm()
  const postRec = new RecordId('social_post', postId)
  const [last] = await db
    .select('social_reply')
    .where((r) => r.post.eq(postRec))
    .orderBy('sort_order', 'DESC')
    .limit(1)
    .return((r) => ({ sort_order: r.sort_order }))

  const nextOrder = Number(last?.sort_order ?? 0) + 1
  const replyId = `r-${Date.now().toString(36)}`
  await db.create('social_reply', replyId).content({
    post: postRec,
    author: new RecordId('user', user.id),
    sort_order: nextOrder,
    body: text,
    created_at: new Date()
  })
}
