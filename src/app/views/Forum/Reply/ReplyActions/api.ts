import { rawId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleReplyVote({
  data
}: ActionContext): Promise<void> {
  const replyId = typeof data.replyId === 'string' ? data.replyId : ''
  if (!replyId) {
    return
  }

  await surql`
    UPDATE type::record('forum_reply', ${rawId(replyId)})
    SET votes = IF upvoted { math::max([0, (votes ?? 0) - 1]) } ELSE { (votes ?? 0) + 1 },
        upvoted = !upvoted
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

  await surql`
    UPDATE reacted
    SET active = !(active ?? true),
        count = IF (active ?? true) { math::max([0, (count ?? 1) - 1]) } ELSE { (count ?? 0) + 1 }
    WHERE out = type::record('forum_reply', ${rawId(replyId)}) AND emoji = ${emoji}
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

  const [row, err] = await surqlOne<{ is_solution?: boolean }>`
    SELECT is_solution FROM type::record('forum_reply', ${rawId(replyId)}) LIMIT 1
  `
  if (err || !row) {
    return
  }

  const mark = !row.is_solution

  await surql`
    UPDATE forum_reply SET is_solution = false
    WHERE thread = type::record('forum_thread', ${rawId(threadId)})
  `
  if (mark) {
    await surql`
      UPDATE type::record('forum_reply', ${rawId(replyId)}) SET is_solution = true
    `
  }

  await surql`
    UPDATE type::record('forum_thread', ${rawId(threadId)}) SET solved = ${mark}
  `
}
