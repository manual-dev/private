import { RecordId, getSession, idStr, surql, toggleEdge } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadVote({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!threadId) return

  await toggleEdge('voted', new RecordId('forum_thread', threadId))
}

export async function toggleThreadReaction({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!threadId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const threadRec = new RecordId('forum_thread', threadId)

  await db
    .query(surql`
      IF count(SELECT id FROM reacted WHERE in = $auth.id AND out = ${threadRec} AND emoji = ${emoji}) > 0 {
        DELETE reacted WHERE in = $auth.id AND out = ${threadRec} AND emoji = ${emoji};
      } ELSE {
        RELATE $auth.id->reacted->${threadRec} SET emoji = ${emoji};
      };
    `)
    .collect()
}
