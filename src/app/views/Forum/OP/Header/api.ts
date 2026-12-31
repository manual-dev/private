import { RecordId, and, getOrm, idStr, toRecordId } from '#db'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadUnread({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  if (!threadRec) return

  const db = await getOrm()
  const userRec = new RecordId('user', idStr(user.id))

  const existing = await db
    .select('read_state')
    .where((r) => and(r.in.eq(userRec as never), r.out.eq(threadRec as never)))
    .limit(1)
    .return((r) => ({ id: r.id }))

  if (existing.length > 0) {
    await db
      .delete('read_state')
      .where((r) => and(r.in.eq(userRec as never), r.out.eq(threadRec as never)))
  } else {
    await db
      .relate('read_state', userRec, threadRec)
      .set({ last_read_at: new Date() } as never)
  }
}
