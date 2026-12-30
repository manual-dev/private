import { RecordId, getSession, idStr, surql } from '#database'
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

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const msgRec = new RecordId('chat_message', messageId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${userRec} AND out = ${msgRec} AND emoji = ${emoji}
      LIMIT 1
    `)
    .collect()
  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted
        WHERE in = ${userRec} AND out = ${msgRec} AND emoji = ${emoji}
      `)
      .collect()
    return
  }
  await db
    .query(surql`
      RELATE ${userRec}->reacted->${msgRec} SET emoji = ${emoji}
    `)
    .collect()
}
