import { rawId, recordId, surqlBatch } from '#database'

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

function addParticipant(
  countsByMember: Map<string, { member: ContextMember; count: number }>,
  m?: MemberRow
): void {
  if (!m?.id) {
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
  const tRec = recordId('forum_thread', threadId)
  const mRec = memberId ? recordId('user', memberId) : null

  const [batch, err] = await surqlBatch<
    [
      {
        author?: MemberRow
        related?: ForumRelatedThreadItem[]
        tags?: string[]
      }[],
      {
        author?: MemberRow
        is_solution?: boolean
      }[],
      MemberRow[]
    ]
  >`
    SELECT author.*, related, ->tagged->tag.label ?? ->tagged->tag.name AS tags
    FROM ${tRec}
    LIMIT 1;

    SELECT author.*, is_solution
    FROM forum_reply
    WHERE thread = ${tRec};

    SELECT * OMIT password_hash
    FROM ${mRec ?? recordId('user', '__none__')}
    LIMIT 1;
  `

  if (err) {
    throw err
  }

  const [threadRows, replyRows, activeRows] = batch
  const threadRow = threadRows[0]
  const countsByMember = new Map<
    string,
    { member: ContextMember; count: number }
  >()

  addParticipant(countsByMember, threadRow?.author)
  let hasSolution = false
  for (const r of replyRows) {
    addParticipant(countsByMember, r.author)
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
    tags: Array.isArray(threadRow?.tags)
      ? threadRow.tags.filter(Boolean)
      : [],
    activeMember: memberId && activeRows[0] ? mapMember(activeRows[0]) : undefined
  }
}
