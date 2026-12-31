import { RecordId, and, getOrm, idStr, toggleUserEdge, toRecordId } from '#db'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadVote({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  if (!threadRec) return

  await toggleUserEdge('voted', user.id, threadRec)
}

export async function toggleThreadReaction({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!threadRec || !emoji || emoji.length > 16) return

  const db = await getOrm()
  const meRec = new RecordId('user', idStr(user.id))
  const existing = await db
    .select('reacted')
    .where((r) =>
      and(
        r.in.eq(meRec as never),
        r.out.eq(threadRec as never),
        r.emoji.eq(emoji)
      )
    )
    .limit(1)
    .return((r) => ({ id: r.id }))

  if (existing.length > 0) {
    await db
      .delete('reacted')
      .where((r) =>
        and(
          r.in.eq(meRec as never),
          r.out.eq(threadRec as never),
          r.emoji.eq(emoji)
        )
      )
    return
  }

  await db.relate('reacted', meRec, threadRec).set({ emoji } as never)
}
