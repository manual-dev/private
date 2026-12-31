import { RecordId, getSession, idStr, surql, toggleEdge } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleReplyVote({
  data
}: ActionContext): Promise<void> {
  const replyId =
    typeof data.replyId === 'string' ? idStr(data.replyId) : ''
  if (!replyId) return

  await toggleEdge('voted', new RecordId('forum_reply', replyId))
}

export async function toggleReplyReaction({
  data
}: ActionContext): Promise<void> {
  const replyId =
    typeof data.replyId === 'string' ? idStr(data.replyId) : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!replyId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const replyRec = new RecordId('forum_reply', replyId)

  await db
    .query(surql`
      IF count(SELECT id FROM reacted WHERE in = $auth.id AND out = ${replyRec} AND emoji = ${emoji}) > 0 {
        DELETE reacted WHERE in = $auth.id AND out = ${replyRec} AND emoji = ${emoji};
      } ELSE {
        RELATE $auth.id->reacted->${replyRec} SET emoji = ${emoji};
      };
    `)
    .collect()
}

export async function toggleReplySolution({
  data
}: ActionContext): Promise<void> {
  const replyId =
    typeof data.replyId === 'string' ? idStr(data.replyId) : ''
  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!replyId || !threadId) return

  const db = await getSession()
  const replyRec = new RecordId('forum_reply', replyId)
  const threadRec = new RecordId('forum_thread', threadId)

  await db
    .query(surql`
      LET $row = SELECT VALUE is_solution FROM ONLY ${replyRec};
      IF $row != NONE {
        LET $mark = !$row;
        UPDATE forum_reply SET is_solution = false WHERE thread = ${threadRec};
        UPDATE ${replyRec} SET is_solution = $mark;
        UPDATE ${threadRec} SET solved = $mark;
      };
    `)
    .collect()
}
