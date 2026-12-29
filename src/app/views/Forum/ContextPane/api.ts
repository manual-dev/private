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
    [threadAuthorRows, threadAuthorErr],
    [replyAuthorRows, replyAuthorErr],
    [memberRows, memberErr],
    [relatedRows, relatedErr],
    [tagRows, tagErr],
    [solRows, solErr],
    activeMember
  ] = await Promise.all([
    sql<{ author_id: string }>`
      SELECT author_id FROM forum_threads WHERE id = ${threadId} LIMIT 1
    `,
    sql<{ author_id: string }>`
      SELECT author_id FROM forum_replies WHERE thread_id = ${threadId}
    `,
    sql<ForumMemberRow>`SELECT * FROM forum_members`,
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

  if (threadAuthorErr) {
    throw threadAuthorErr
  }
  if (replyAuthorErr) {
    throw replyAuthorErr
  }
  if (memberErr) {
    throw memberErr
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

  const membersById = new Map<string, ForumMember>()
  for (const row of memberRows) {
    membersById.set(row.id, mapForumMember(row))
  }

  const counts = new Map<string, number>()
  const opAuthorId = threadAuthorRows[0]?.author_id
  if (opAuthorId) {
    counts.set(opAuthorId, 1)
  }
  for (const row of replyAuthorRows) {
    counts.set(row.author_id, (counts.get(row.author_id) ?? 0) + 1)
  }

  const participants: { member: ForumMember; count: number }[] = []
  for (const [id, count] of counts.entries()) {
    const member = membersById.get(id)
    if (member) {
      participants.push({ member, count })
    }
  }
  participants.sort((a, b) => b.count - a.count)

  return {
    totalReplies: replyAuthorRows.length,
    hasSolution: solRows.length > 0,
    participants,
    relatedThreads: relatedRows,
    tags: tagRows.map((r) => r.tag),
    activeMember
  }
}
