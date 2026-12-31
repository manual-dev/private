import { RecordId, getSession, idStr, surql } from '#database'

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

export interface ForumRelatedThreadItem {
  id: string
  num: string
  title: string
}

const MEMBER_PROJECTION = `id: record::id(id), name, handle, role, avatar, banner, illustrated, bio, location, joined`

function addParticipant(
  countsByMember: Map<string, { member: ContextMember; count: number }>,
  m?: Omit<ContextMember, 'threadsCount' | 'repliesCount' | 'solutionsCount'>
): void {
  if (!m?.id) return
  const existing = countsByMember.get(m.id)
  if (existing) {
    existing.count += 1
  } else {
    countsByMember.set(m.id, {
      member: { ...m, threadsCount: 0, repliesCount: 0, solutionsCount: 0 },
      count: 1
    })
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
  const tRec = new RecordId('forum_thread', idStr(threadId))
  const mRec = memberId ? new RecordId('user', idStr(memberId)) : null
  const db = await getSession()

  const [threadRows, replyRows, activeRows, relatedRows] = await db
    .query<
      [
        Array<{
          author?: ContextMember
          tags?: string[]
        }>,
        Array<{
          author?: ContextMember
          isSolution?: boolean
        }>,
        ContextMember[],
        ForumRelatedThreadItem[]
      ]
    >(surql`
      SELECT
        author.{ id: record::id(id), name, handle, role, avatar, banner, illustrated, bio, location, joined } AS author,
        ->tagged->tag.label AS tags
      FROM ${tRec}
      LIMIT 1;

      SELECT
        author.{ id: record::id(id), name, handle, role, avatar, banner, illustrated, bio, location, joined } AS author,
        is_solution AS isSolution
      FROM forum_reply
      WHERE thread = ${tRec};

      SELECT
        record::id(id) AS id, name, handle, role, avatar, banner, illustrated, bio, location, joined,
        (SELECT count() AS c FROM forum_thread WHERE author = $parent.id GROUP ALL)[0].c ?? 0 AS threadsCount,
        (SELECT count() AS c FROM forum_reply WHERE author = $parent.id GROUP ALL)[0].c ?? 0 AS repliesCount,
        (SELECT count() AS c FROM forum_reply WHERE author = $parent.id AND is_solution = true GROUP ALL)[0].c ?? 0 AS solutionsCount
      FROM user
      WHERE ${mRec !== null} AND id = ${mRec}
      LIMIT 1;

      SELECT record::id(id) AS id, num, title
      FROM forum_thread
      WHERE board = (SELECT VALUE board FROM ONLY ${tRec}) AND id != ${tRec}
      ORDER BY votes DESC, created_at DESC
      LIMIT 4;
    `)
    .collect()

  const threadRow = threadRows?.[0]
  const countsByMember = new Map<
    string,
    { member: ContextMember; count: number }
  >()
  addParticipant(countsByMember, threadRow?.author)
  let hasSolution = false
  for (const r of replyRows ?? []) {
    addParticipant(countsByMember, r.author)
    if (r.isSolution) hasSolution = true
  }

  const participants = Array.from(countsByMember.values()).sort(
    (a, b) =>
      b.count - a.count || a.member.name.localeCompare(b.member.name)
  )

  // Keep reference clear if unused
  void MEMBER_PROJECTION

  return {
    totalReplies: (replyRows ?? []).length,
    hasSolution,
    participants,
    relatedThreads: (relatedRows ?? []).map((rt) => ({
      id: rt.id,
      num: rt.num || `#${rt.id}`,
      title: rt.title
    })),
    tags: (threadRow?.tags ?? []).filter(Boolean),
    activeMember: activeRows?.[0]
  }
}
