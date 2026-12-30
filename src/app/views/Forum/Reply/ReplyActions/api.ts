import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleReplyVote({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const replyId =
    typeof data.replyId === 'string' ? idStr(data.replyId) : ''
  if (!replyId) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const replyRec = new RecordId('forum_reply', replyId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM voted WHERE in = ${userRec} AND out = ${replyRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE voted WHERE in = ${userRec} AND out = ${replyRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${userRec}->voted->${replyRec}`)
      .collect()
  }
}

export async function toggleReplyReaction({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const replyId =
    typeof data.replyId === 'string' ? idStr(data.replyId) : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!replyId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const replyRec = new RecordId('forum_reply', replyId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${userRec} AND out = ${replyRec} AND emoji = ${emoji}
      LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted WHERE in = ${userRec} AND out = ${replyRec} AND emoji = ${emoji}
      `)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${userRec}->reacted->${replyRec} SET emoji = ${emoji}
      `)
      .collect()
  }
}

export async function toggleReplySolution({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const replyId =
    typeof data.replyId === 'string' ? idStr(data.replyId) : ''
  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!replyId || !threadId) return

  const db = await getSession()
  const replyRec = new RecordId('forum_reply', replyId)
  const threadRec = new RecordId('forum_thread', threadId)

  const [rows] = await db
    .query<[Array<{ is_solution?: boolean }>]>(surql`
      SELECT is_solution FROM ${replyRec} LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  if (!row) return

  const mark = !row.is_solution

  await db
    .query(surql`
      UPDATE forum_reply SET is_solution = false WHERE thread = ${threadRec};
      UPDATE ${replyRec} SET is_solution = ${mark};
      UPDATE ${threadRec} SET solved = ${mark};
    `)
    .collect()
}
