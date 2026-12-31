import { RecordId, and, getOrm, idStr, toggleUserEdge, toRecordId } from '#db'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleReplyVote({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const replyRec = toRecordId(
    'forum_reply',
    typeof data.replyId === 'string' ? data.replyId : ''
  )
  if (!replyRec) return

  await toggleUserEdge('voted', user.id, replyRec)
}

export async function toggleReplyReaction({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const replyRec = toRecordId(
    'forum_reply',
    typeof data.replyId === 'string' ? data.replyId : ''
  )
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!replyRec || !emoji || emoji.length > 16) return

  const db = await getOrm()
  const meRec = new RecordId('user', idStr(user.id))
  const existing = await db
    .select('reacted')
    .where((r) =>
      and(
        r.in.eq(meRec as never),
        r.out.eq(replyRec as never),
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
          r.out.eq(replyRec as never),
          r.emoji.eq(emoji)
        )
      )
    return
  }

  await db.relate('reacted', meRec, replyRec).set({ emoji } as never)
}

export async function toggleReplySolution({
  data
}: ActionContext): Promise<void> {
  const replyRec = toRecordId(
    'forum_reply',
    typeof data.replyId === 'string' ? data.replyId : ''
  )
  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  if (!replyRec || !threadRec) return

  const db = await getOrm()
  const [reply] = await db
    .select('forum_reply')
    .where((r) => r.id.eq(replyRec))
    .limit(1)
    .return((r) => ({ is_solution: r.is_solution }))
  if (!reply) return

  const mark = !reply.is_solution
  await db.batch(
    db
      .update('forum_reply')
      .where((r) => r.thread.eq(threadRec))
      .merge({ is_solution: false }),
    db
      .update('forum_reply')
      .where((r) => r.id.eq(replyRec))
      .merge({ is_solution: mark }),
    db
      .update('forum_thread')
      .where((t) => t.id.eq(threadRec))
      .merge({ solved: mark })
  )
}
