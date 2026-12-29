import { sql } from '#database'

import {
  getForumMemberById,
  mapForumMember,
  type ForumMemberRow
} from '../api.ts'

import type { ForumMember } from '../types.ts'

export interface ForumRelatedThreadItem {
  id: string
  num: string
  title: string
}

export interface ForumContextPaneData {
  totalReplies: number
  hasSolution: boolean
  participants: { member: ForumMember; count: number }[]
  relatedThreads: ForumRelatedThreadItem[]
  tags: string[]
  activeMember?: ForumMember
}

export async function getForumContextPaneData(
  threadId: string,
  memberId?: string
): Promise<ForumContextPaneData> {
  const [
    [participantRows, participantErr],
    [replyCountRows, replyCountErr],
    [relatedRows, relatedErr],
    [tagRows, tagErr],
    [solRows, solErr],
    activeMember
  ] = await Promise.all([
    sql<ForumMemberRow & { post_count: number }>`
      SELECT m.*, COUNT(*) AS post_count
      FROM (
        SELECT author_id FROM forum_threads WHERE id = ${threadId}
        UNION ALL
        SELECT author_id FROM forum_replies WHERE thread_id = ${threadId}
      ) p
      JOIN forum_members m ON m.id = p.author_id
      GROUP BY m.id
      ORDER BY post_count DESC, m.name ASC
    `,
    sql<{ cnt: number }>`
      SELECT COUNT(*) AS cnt FROM forum_replies WHERE thread_id = ${threadId}
    `,
    sql<ForumRelatedThreadItem>`
      SELECT t.id, t.num, t.title
      FROM forum_thread_related r
      JOIN forum_threads t ON t.id = r.related_id
      WHERE r.thread_id = ${threadId}
      ORDER BY r.sort_order ASC
    `,
    sql<{ tag: string }>`
      SELECT tag FROM forum_thread_tags WHERE thread_id = ${threadId}
    `,
    sql<{ id: string }>`
      SELECT id FROM forum_replies
      WHERE thread_id = ${threadId} AND is_solution = 1
      LIMIT 1
    `,
    memberId ? getForumMemberById(memberId) : Promise.resolve(undefined)
  ])

  if (participantErr) {
    throw participantErr
  }
  if (replyCountErr) {
    throw replyCountErr
  }
  if (relatedErr) {
    throw relatedErr
  }
  if (tagErr) {
    throw tagErr
  }
  if (solErr) {
    throw solErr
  }

  return {
    totalReplies: Number(replyCountRows[0]?.cnt ?? 0),
    hasSolution: solRows.length > 0,
    participants: participantRows.map((row) => ({
      member: mapForumMember(row),
      count: Number(row.post_count)
    })),
    relatedThreads: relatedRows,
    tags: tagRows.map((r) => r.tag),
    activeMember
  }
}
