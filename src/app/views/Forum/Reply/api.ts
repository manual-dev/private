import { sql } from '#database'

import {
  buildForumReplyTree,
  getForumMembersMap,
  type ForumReactionRow,
  type ForumReplyRow
} from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type { ForumReplySort } from '../href.ts'
import type { ForumMember, ForumReaction, ForumReply } from '../types.ts'

export interface ForumReplyListData {
  opAuthorId: string
  totalReplies: number
  replies: ForumReply[]
  members: Record<string, ForumMember>
}

export async function getForumReplyListData(
  threadId: string,
  replySort: ForumReplySort = 'oldest'
): Promise<ForumReplyListData> {
  const [
    [threadRows, threadErr],
    [replyRows, replyErr],
    [reactRows, reactErr],
    members
  ] = await Promise.all([
    sql<{ author_id: string }>`
      SELECT author_id FROM forum_threads WHERE id = ${threadId} LIMIT 1
    `,
    sql<ForumReplyRow>`
      SELECT * FROM forum_replies
      WHERE thread_id = ${threadId}
      ORDER BY created_at ASC
    `,
    sql<ForumReactionRow>`
      SELECT r.target_type, r.target_id, r.emoji, r.count, r.active
      FROM forum_reactions r
      JOIN forum_replies fr ON fr.id = r.target_id
      WHERE r.target_type = 'reply' AND fr.thread_id = ${threadId}
    `,
    getForumMembersMap()
  ])

  if (threadErr) {
    throw threadErr
  }
  if (replyErr) {
    throw replyErr
  }
  if (reactErr) {
    throw reactErr
  }

  const reactionsByReply = new Map<string, ForumReaction[]>()
  for (const row of reactRows) {
    const list = reactionsByReply.get(row.target_id) ?? []
    list.push({
      emoji: row.emoji,
      count: row.count,
      active: row.active === 1
    })
    reactionsByReply.set(row.target_id, list)
  }

  const replies = buildForumReplyTree(replyRows, reactionsByReply)
  if (replySort === 'newest') {
    replies.sort((a, b) => b.createdAt - a.createdAt)
  } else if (replySort === 'top') {
    replies.sort((a, b) => b.votes - a.votes || a.createdAt - b.createdAt)
  }

  return {
    opAuthorId: threadRows[0]?.author_id ?? '',
    totalReplies: replyRows.length,
    replies,
    members
  }
}

export async function toggleReplyVote({ data }: ActionContext): Promise<void> {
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

export async function toggleReplyReaction({ data }: ActionContext): Promise<void> {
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

export async function toggleReplySolution({ data }: ActionContext): Promise<void> {
  const replyId = typeof data.replyId === 'string' ? data.replyId : ''
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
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
