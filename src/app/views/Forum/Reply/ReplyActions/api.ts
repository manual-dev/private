import { sql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleReplyVote({
  data
}: ActionContext): Promise<void> {
  const replyId = typeof data.replyId === 'string' ? data.replyId : ''
  if (!replyId) {
    return
  }

  await sql`
    UPDATE forum_replies
    SET votes = CASE WHEN upvoted = 1 THEN MAX(0, votes - 1) ELSE votes + 1 END,
        upvoted = CASE WHEN upvoted = 1 THEN 0 ELSE 1 END
    WHERE id = ${replyId}
  `
}

export async function toggleReplyReaction({
  data
}: ActionContext): Promise<void> {
  const replyId = typeof data.replyId === 'string' ? data.replyId : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji : ''
  if (!replyId || !emoji) {
    return
  }

  await sql`
    UPDATE forum_reactions
    SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
        active = CASE WHEN active = 1 THEN 0 ELSE 1 END
    WHERE target_type = 'reply' AND target_id = ${replyId} AND emoji = ${emoji}
  `
}

export async function toggleReplySolution({
  data
}: ActionContext): Promise<void> {
  const replyId = typeof data.replyId === 'string' ? data.replyId : ''
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  if (!replyId || !threadId) {
    return
  }

  const [rows, err] = await sql<{ is_solution: number }>`
    SELECT is_solution FROM forum_replies WHERE id = ${replyId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  const mark = rows[0].is_solution !== 1

  await sql`
    UPDATE forum_replies SET is_solution = 0 WHERE thread_id = ${threadId}
  `
  if (mark) {
    await sql`
      UPDATE forum_replies SET is_solution = 1 WHERE id = ${replyId}
    `
  }

  await sql`
    UPDATE forum_threads SET solved = ${mark ? 1 : 0} WHERE id = ${threadId}
  `
}
