import { RecordId, and, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function voteSocialPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId =
    typeof data.postId === 'string' ? idStr(data.postId.trim()) : ''
  const optionId =
    typeof data.optionId === 'string' ? data.optionId.trim() : ''
  if (!postId || !optionId) return

  const db = await getOrm()
  const postRec = new RecordId('social_post', postId)
  const meRec = new RecordId('user', user.id)
  const [poll] = await db
    .select('social_poll')
    .where((p) => p.post.eq(postRec))
    .limit(1)
    .return((p) => ({ id: p.id, options: p.options }))
  const options = (poll?.options ?? []) as Array<{ id: string }>
  if (!poll || !options.some((o) => o.id === optionId)) return

  const existing = await db
    .select('voted')
    .where((v) => and(v.in.eq(meRec), v.out.eq(poll.id as never)))
    .limit(1)
    .return((v) => ({ id: v.id }))

  if (existing.length > 0) {
    await db
      .update('voted')
      .where((v) => and(v.in.eq(meRec), v.out.eq(poll.id as never)))
      .set({ option_id: optionId })
  } else {
    await db.relate('voted', meRec, poll.id).set({ option_id: optionId })
  }
}
