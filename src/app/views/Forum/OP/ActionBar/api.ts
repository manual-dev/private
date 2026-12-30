import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadVote({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!threadId) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const threadRec = new RecordId('forum_thread', threadId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM voted WHERE in = ${userRec} AND out = ${threadRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE voted WHERE in = ${userRec} AND out = ${threadRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${userRec}->voted->${threadRec}`)
      .collect()
  }
}

export async function toggleThreadReaction({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!threadId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const threadRec = new RecordId('forum_thread', threadId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${userRec} AND out = ${threadRec} AND emoji = ${emoji}
      LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted WHERE in = ${userRec} AND out = ${threadRec} AND emoji = ${emoji}
      `)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${userRec}->reacted->${threadRec} SET emoji = ${emoji}
      `)
      .collect()
  }
}
