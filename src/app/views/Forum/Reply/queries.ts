import { sql } from '#database'

import {
  buildReplyTree,
  getMembersMap,
  type ReactionRow,
  type ReplyRow
} from '../queries.ts'
import type { ForumMember, ForumReaction, ForumReply } from '../types.ts'

export interface ReplyListData {
  opAuthorId: string
  totalReplies: number
  replies: ForumReply[]
  members: Record<string, ForumMember>
}

export async function getReplyListData(
  threadId: string
): Promise<ReplyListData> {
  const [
    [threadRows, threadErr],
    [replyRows, replyErr],
    [reactRows, reactErr],
    members
  ] = await Promise.all([
    sql<{ author_id: string }>`
      SELECT author_id FROM forum_threads WHERE id = ${threadId} LIMIT 1
    `,
    sql<ReplyRow>`
      SELECT * FROM forum_replies
      WHERE thread_id = ${threadId}
      ORDER BY created_at ASC
    `,
    sql<ReactionRow>`
      SELECT r.target_type, r.target_id, r.emoji, r.count, r.active
      FROM forum_reactions r
      JOIN forum_replies fr ON fr.id = r.target_id
      WHERE r.target_type = 'reply' AND fr.thread_id = ${threadId}
    `,
    getMembersMap()
  ])

  if (threadErr) throw threadErr
  if (replyErr) throw replyErr
  if (reactErr) throw reactErr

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

  return {
    opAuthorId: threadRows[0]?.author_id ?? '',
    totalReplies: replyRows.length,
    replies: buildReplyTree(replyRows, reactionsByReply),
    members
  }
}
