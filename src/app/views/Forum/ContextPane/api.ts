import { sql } from '#database'

export interface ContextMember {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  banner: string
  illustrated: boolean
  bio: string
  location: string
  joined: string
  threadsCount: number
  repliesCount: number
  solutionsCount: number
}

interface MemberRow {
  id: string
  name: string
  handle: string
  role: string | null
  avatar: string
  banner: string
  illustrated: number
  bio: string
  location: string
  joined: string
  threads_count: number
  replies_count: number
  solutions_count: number
}

function mapMember(row: MemberRow): ContextMember {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role ?? undefined,
    avatar: row.avatar,
    banner: row.banner,
    illustrated: row.illustrated === 1,
    bio: row.bio,
    location: row.location,
    joined: row.joined,
    threadsCount: row.threads_count,
    repliesCount: row.replies_count,
    solutionsCount: row.solutions_count
  }
}

export interface ForumRelatedThreadItem {
  id: string
  num: string
  title: string
}

export async function getForumContextPaneData(
  threadId: string,
  memberId?: string
): Promise<{
  totalReplies: number
  hasSolution: boolean
  participants: { member: ContextMember; count: number }[]
  relatedThreads: ForumRelatedThreadItem[]
  tags: string[]
  activeMember?: ContextMember
}> {
  const [
    [participantRows, participantErr],
    [replyCountRows, replyCountErr],
    [relatedRows, relatedErr],
    [tagRows, tagErr],
    [solRows, solErr],
    activeRes
  ] = await Promise.all([
    sql<MemberRow & { post_count: number }>`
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
    memberId
      ? sql<MemberRow>`SELECT * FROM forum_members WHERE id = ${memberId} LIMIT 1`
      : Promise.resolve([[] as MemberRow[], null] as const)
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
  if (activeRes[1]) {
    throw activeRes[1]
  }

  return {
    totalReplies: Number(replyCountRows[0]?.cnt ?? 0),
    hasSolution: solRows.length > 0,
    participants: participantRows.map((row) => ({
      member: mapMember(row),
      count: Number(row.post_count)
    })),
    relatedThreads: relatedRows,
    tags: tagRows.map((r) => r.tag),
    activeMember: activeRes[0][0] ? mapMember(activeRes[0][0]) : undefined
  }
}
