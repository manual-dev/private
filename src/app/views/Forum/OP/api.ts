import { sql } from '#database'

import {
  getForumMemberById,
  getForumThreadPoll,
  mapForumThreadBase,
  type ForumReactionRow,
  type ForumThreadRow
} from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type { ForumMember, ForumPoll, ForumReaction, ForumThread } from '../types.ts'

export interface ForumOpData {
  thread: ForumThread & { watching: boolean }
  author: ForumMember
  channelLabel: string
  totalReplies: number
  solutionExcerpt?: string
  solutionAuthorName?: string
  poll?: ForumPoll & { pickedOptionId: string | null }
}

export async function getForumOpData(
  threadId: string
): Promise<ForumOpData | null> {
  const [
    [threadRows, threadErr],
    [reactRows, reactErr],
    [replyCountRows, replyCountErr],
    [solRows, solErr],
    poll
  ] = await Promise.all([
    sql<ForumThreadRow & { channel_label: string }>`
      SELECT t.*, c.label AS channel_label
      FROM forum_threads t
      JOIN forum_channels c ON c.id = t.channel_id
      WHERE t.id = ${threadId}
      LIMIT 1
    `,
    sql<ForumReactionRow>`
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
    getForumThreadPoll(threadId)
  ])

  if (threadErr) {
    throw threadErr
  }
  if (reactErr) {
    throw reactErr
  }
  if (replyCountErr) {
    throw replyCountErr
  }
  if (solErr) {
    throw solErr
  }

  const row = threadRows[0]
  if (!row) {
    return null
  }

  const author = await getForumMemberById(row.author_id)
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
      ...mapForumThreadBase(row),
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

export async function toggleThreadVote({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await sql`
    UPDATE forum_threads
    SET votes = CASE WHEN upvoted = 1 THEN MAX(0, votes - 1) ELSE votes + 1 END,
        upvoted = CASE WHEN upvoted = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}

export async function toggleThreadReaction({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji : ''
  if (!threadId || !emoji) {
    return
  }

  await sql`
    UPDATE forum_reactions
    SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
        active = CASE WHEN active = 1 THEN 0 ELSE 1 END
    WHERE target_type = 'thread' AND target_id = ${threadId} AND emoji = ${emoji}
  `
}

export async function toggleThreadUnread({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await sql`
    UPDATE forum_threads
    SET unread = CASE WHEN unread = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}

export async function votePollOption({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  const optionId = typeof data.optionId === 'string' ? data.optionId : ''
  if (!threadId || !optionId) {
    return
  }

  const [rows, err] = await sql<{ picked_option_id: string | null }>`
    SELECT picked_option_id FROM forum_polls WHERE thread_id = ${threadId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  const prev = rows[0].picked_option_id
  if (prev === optionId) {
    await sql`
      UPDATE forum_poll_options SET votes = MAX(0, votes - 1) WHERE id = ${optionId} AND thread_id = ${threadId}
    `
    await sql`
      UPDATE forum_polls SET picked_option_id = NULL WHERE thread_id = ${threadId}
    `
    return
  }

  if (prev) {
    await sql`
      UPDATE forum_poll_options SET votes = MAX(0, votes - 1) WHERE id = ${prev} AND thread_id = ${threadId}
    `
  }

  await sql`
    UPDATE forum_poll_options SET votes = votes + 1 WHERE id = ${optionId} AND thread_id = ${threadId}
  `
  await sql`
    UPDATE forum_polls SET picked_option_id = ${optionId} WHERE thread_id = ${threadId}
  `
}
