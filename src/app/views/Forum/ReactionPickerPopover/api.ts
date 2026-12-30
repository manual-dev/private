import { RecordId, getSession, idStr, surql } from '#database'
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
  const targetId =
    typeof data.targetId === 'string' ? idStr(data.targetId.trim()) : ''
  const emoji =
    typeof data.emoji === 'string' ? data.emoji.trim() : ''

  if (!targetId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const targetRec = new RecordId(targetTable, targetId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${userRec} AND out = ${targetRec} AND emoji = ${emoji}
      LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted
        WHERE in = ${userRec} AND out = ${targetRec} AND emoji = ${emoji}
      `)
      .collect()
    return
  }

  await db
    .query(surql`
      RELATE ${userRec}->reacted->${targetRec} SET emoji = ${emoji}
    `)
    .collect()
}
