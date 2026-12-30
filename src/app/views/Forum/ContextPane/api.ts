import { rawId, surql, surqlOne } from '#database'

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
  role?: string | null
  avatar?: string
  banner?: string
  illustrated?: boolean | number
  bio?: string
  location?: string
  joined?: string
  threads_count?: number
  replies_count?: number
  solutions_count?: number
}

function mapMember(row: MemberRow): ContextMember {
  return {
    id: rawId(row.id),
    name: row.name,
    handle: row.handle,
    role: row.role ?? undefined,
    avatar: row.avatar ?? '',
    banner: row.banner ?? '',
    illustrated: Boolean(row.illustrated),
    bio: row.bio ?? '',
    location: row.location ?? '',
    joined: row.joined ?? '',
    threadsCount: row.threads_count ?? 0,
    repliesCount: row.replies_count ?? 0,
    solutionsCount: row.solutions_count ?? 0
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
    [threadRow, threadErr],
    [replyRows, replyErr],
    [tagRows, tagErr],
    activeRes
  ] = await Promise.all([
    surqlOne<{
      author?: MemberRow
      related?: ForumRelatedThreadItem[]
    }>`
      SELECT author.*, related FROM type::record('forum_thread', ${rawId(threadId)}) LIMIT 1
    `,
    surql<{
      author?: MemberRow
      is_solution?: boolean
    }>`
      SELECT author.*, is_solution
      FROM forum_reply
      WHERE thread = type::record('forum_thread', ${rawId(threadId)})
    `,
    surql<{
      out?: string
      tag_name?: string
    }>`
      SELECT out, out.name AS tag_name
      FROM tagged
      WHERE in = type::record('forum_thread', ${rawId(threadId)})
    `,
    memberId
      ? surqlOne<MemberRow>`SELECT * FROM type::record('user', ${rawId(memberId)}) LIMIT 1`
      : Promise.resolve([null, null] as const)
  ])

  if (threadErr) {
    throw threadErr
  }
  if (replyErr) {
    throw replyErr
  }
  if (tagErr) {
    throw tagErr
  }
  if (activeRes[1]) {
    throw activeRes[1]
  }

  const countsByMember = new Map<
    string,
    { member: ContextMember; count: number }
  >()
  const addParticipant = (m?: MemberRow) => {
    if (!m || !m.id) {
      return
    }
    const id = rawId(m.id)
    const existing = countsByMember.get(id)
    if (existing) {
      existing.count += 1
    } else {
      countsByMember.set(id, { member: mapMember(m), count: 1 })
    }
  }

  addParticipant(threadRow?.author)
  let hasSolution = false
  for (const r of replyRows) {
    addParticipant(r.author)
    if (r.is_solution) {
      hasSolution = true
    }
  }

  const participants = Array.from(countsByMember.values()).sort(
    (a, b) =>
      b.count - a.count || a.member.name.localeCompare(b.member.name)
  )

  return {
    totalReplies: replyRows.length,
    hasSolution,
    participants,
    relatedThreads: Array.isArray(threadRow?.related)
      ? threadRow.related.map((rt) => ({
          id: rawId(rt.id),
          num: rt.num ?? `#${rawId(rt.id)}`,
          title: rt.title
        }))
      : [],
    tags: tagRows
      .map((r) => r.tag_name ?? rawId(r.out))
      .filter(Boolean),
    activeMember: activeRes[0] ? mapMember(activeRes[0]) : undefined
  }
}
