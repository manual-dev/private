import { sql } from '#database'

import {
  getMemberById,
  getThreadPoll,
  mapThreadBase,
  type ReactionRow,
  type ThreadRow
} from '../queries.ts'
import type { ForumMember, ForumPoll, ForumReaction, ForumThread } from '../types.ts'

export interface OpData {
  thread: ForumThread & { watching: boolean }
  author: ForumMember
  channelLabel: string
  totalReplies: number
  solutionExcerpt?: string
  solutionAuthorName?: string
  poll?: ForumPoll & { pickedOptionId: string | null }
}

export async function getOpData(threadId: string): Promise<OpData | null> {
  const [
    [threadRows, threadErr],
    [reactRows, reactErr],
    [replyCountRows, replyCountErr],
    [solRows, solErr],
    poll
  ] = await Promise.all([
    sql<ThreadRow & { channel_label: string }>`
      SELECT t.*, c.label AS channel_label
      FROM forum_threads t
      JOIN forum_channels c ON c.id = t.channel_id
      WHERE t.id = ${threadId}
      LIMIT 1
    `,
    sql<ReactionRow>`
      SELECT target_type, target_id, emoji, count, active
      FROM forum_reactions
      WHERE target_type = 'thread' AND target_id = ${threadId}
    `,
    sql<{ total: number }>`
      SELECT COUNT(*) AS total FROM forum_replies WHERE thread_id = ${threadId}
    `,
    sql<{ paragraphs_json: string; author_name: string }>`
      SELECT r.paragraphs_json, m.name AS author_name
      FROM forum_replies r
      JOIN forum_members m ON m.id = r.author_id
      WHERE r.thread_id = ${threadId} AND r.is_solution = 1
      LIMIT 1
    `,
    getThreadPoll(threadId)
  ])

  if (threadErr) throw threadErr
  if (reactErr) throw reactErr
  if (replyCountErr) throw replyCountErr
  if (solErr) throw solErr

  const row = threadRows[0]
  if (!row) {
    return null
  }

  const author = await getMemberById(row.author_id)
  if (!author) {
    return null
  }

  const reactions: ForumReaction[] = reactRows.map((r) => ({
    emoji: r.emoji,
    count: r.count,
    active: r.active === 1
  }))

  let solutionExcerpt: string | undefined
  if (solRows[0]) {
    try {
      const parsed: unknown = JSON.parse(solRows[0].paragraphs_json)
      if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
        solutionExcerpt = parsed[0]
      }
    } catch {}
  }

  return {
    thread: {
      ...mapThreadBase(row),
      reactions,
      poll
    },
    author,
    channelLabel: row.channel_label,
    totalReplies: replyCountRows[0]?.total ?? 0,
    solutionExcerpt,
    solutionAuthorName: solRows[0]?.author_name,
    poll
  }
}
