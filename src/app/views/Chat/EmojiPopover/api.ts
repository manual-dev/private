import { RecordId, and, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function addReaction({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId.trim()) : ''
  const emoji =
    typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!messageId || !emoji || emoji.length > 16) return

  const db = await getOrm()
  const userRec = new RecordId('user', user.id)
  const msgRec = new RecordId('chat_message', messageId)

  const existing = await db
    .select('reacted')
    .where((r) =>
      and(r.in.eq(userRec), r.out.eq(msgRec as never), r.emoji.eq(emoji))
    )
    .limit(1)
    .return((r) => ({ id: r.id }))
  if (existing.length > 0) {
    await db
      .delete('reacted')
      .where((r) =>
        and(r.in.eq(userRec), r.out.eq(msgRec as never), r.emoji.eq(emoji))
      )
    return
  }
  await db
    .relate('reacted', userRec, msgRec)
    .set({ emoji, created_at: new Date() })
}
