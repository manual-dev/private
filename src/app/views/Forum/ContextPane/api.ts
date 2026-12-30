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

interface MemberRow {
  id: RecordId
  name: string
  handle: string
  role?: string | null
  avatar?: string
  banner?: string
  illustrated?: boolean
  bio?: string
  location?: string
  joined?: string
  threads_count?: number
  replies_count?: number
  solutions_count?: number
}

function mapMember(row: MemberRow): ContextMember {
  return {
    id: idStr(row.id),
    name: row.name,
    handle: row.handle,
    role: row.role ?? undefined,
    avatar: row.avatar ?? '',
    banner: row.banner ?? '',
    illustrated: Boolean(row.illustrated),
    bio: row.bio ?? '',
    location: row.location ?? '',
    joined: row.joined ?? '',
    threadsCount: Number(row.threads_count ?? 0),
    repliesCount: Number(row.replies_count ?? 0),
    solutionsCount: Number(row.solutions_count ?? 0)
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
  if (!m?.id) return
  const id = idStr(m.id)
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
  const tRec = new RecordId('forum_thread', idStr(threadId))
  const mRec = memberId ? new RecordId('user', idStr(memberId)) : null
  const db = await getSession()

  const [threadRows, replyRows, activeRows] = await db
    .query<
      [
        Array<{
          author?: MemberRow
          tags?: string[]
          board?: RecordId
        }>,
        Array<{
          author?: MemberRow
          is_solution?: boolean
        }>,
        MemberRow[]
      ]
    >(surql`
      SELECT
        author.{id, name, handle, role, avatar, banner, illustrated, bio, location, joined} AS author,
        board,
        ->tagged->tag.label AS tags
      FROM ${tRec}
      LIMIT 1;

      SELECT
        author.{id, name, handle, role, avatar, banner, illustrated, bio, location, joined} AS author,
        is_solution
      FROM forum_reply
      WHERE thread = ${tRec};

      ${
        mRec
          ? surql`SELECT
              id, name, handle, role, avatar, banner, illustrated, bio, location, joined,
              (SELECT count() AS c FROM forum_thread WHERE author = $parent.id GROUP ALL)[0].c ?? 0 AS threads_count,
              (SELECT count() AS c FROM forum_reply WHERE author = $parent.id GROUP ALL)[0].c ?? 0 AS replies_count,
              (SELECT count() AS c FROM forum_reply WHERE author = $parent.id AND is_solution = true GROUP ALL)[0].c ?? 0 AS solutions_count
            FROM ${mRec}
            LIMIT 1;`
          : surql`SELECT [] AS id FROM [];`
      }
    `)
    .collect()

  const threadRow = threadRows?.[0]
  let relatedThreads: ForumRelatedThreadItem[] = []
  if (threadRow?.board) {
    const [relatedRows] = await db
      .query<[Array<{ id: RecordId; num?: string; title: string }>]>(surql`
        SELECT id, num, title FROM forum_thread
        WHERE board = ${threadRow.board} AND id != ${tRec}
        ORDER BY votes DESC, created_at DESC
        LIMIT 4
      `)
      .collect()
    relatedThreads = (relatedRows ?? []).map((rt) => ({
      id: idStr(rt.id),
      num: rt.num ?? `#${idStr(rt.id)}`,
      title: rt.title
    }))
  }

  const countsByMember = new Map<
    string,
    { member: ContextMember; count: number }
  >()
  addParticipant(countsByMember, threadRow?.author)
  let hasSolution = false
  for (const r of replyRows ?? []) {
    addParticipant(countsByMember, r.author)
    if (r.is_solution) hasSolution = true
  }

  const participants = Array.from(countsByMember.values()).sort(
    (a, b) =>
      b.count - a.count || a.member.name.localeCompare(b.member.name)
  )

  return {
    totalReplies: (replyRows ?? []).length,
    hasSolution,
    participants,
    relatedThreads,
    tags: Array.isArray(threadRow?.tags)
      ? threadRow.tags.filter(Boolean)
      : [],
    activeMember:
      memberId && activeRows?.[0] ? mapMember(activeRows[0]) : undefined
  }
}
