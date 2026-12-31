import { RecordId, and, getOrm, idStr, toRecordId } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function addForumReaction({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const targetType = data.targetType === 'reply' ? 'reply' : 'thread'
  const targetTable =
    targetType === 'reply' ? 'forum_reply' : 'forum_thread'
  const targetRec = toRecordId(
    targetTable,
    typeof data.targetId === 'string' ? data.targetId.trim() : ''
  )
  const emoji =
    typeof data.emoji === 'string' ? data.emoji.trim() : ''

  if (!targetRec || !emoji || emoji.length > 16) return

  const db = await getOrm()
  const userRec = new RecordId('user', idStr(user.id))

  const existing = await db
    .select('reacted')
    .where((r) =>
      and(
        r.in.eq(userRec as never),
        r.out.eq(targetRec as never),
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
          r.in.eq(userRec as never),
          r.out.eq(targetRec as never),
          r.emoji.eq(emoji)
        )
      )
    return
  }

  await db.relate('reacted', userRec, targetRec).set({ emoji } as never)
}
