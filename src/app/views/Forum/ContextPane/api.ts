import { and, count, getOrm, idStr, toRecordId } from '#db'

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
  const tRec = toRecordId('forum_thread', threadId)
  if (!tRec) {
    return {
      totalReplies: 0,
      hasSolution: false,
      participants: [],
      relatedThreads: [],
      tags: []
    }
  }
  const mRec = memberId ? toRecordId('user', memberId) : null
  const db = await getOrm()

  const [threadRows, replyRows, taggedRows] = await db.batch(
    db
      .select('forum_thread')
      .where((t) => t.id.eq(tRec))
      .limit(1)
      .return((t) => ({ id: t.id, board: t.board, author: t.author })),
    db
      .select('forum_reply')
      .where((r) => r.thread.eq(tRec))
      .return((r) => ({ author: r.author, is_solution: r.is_solution })),
    db
      .select('tagged')
      .where((tg) => tg.in.eq(tRec as never))
      .return((tg) => ({ out: tg.out }))
  )

  const thread = threadRows[0]
  const userIds = new Map<string, NonNullable<typeof mRec>>()
  if (thread?.author) userIds.set(idStr(thread.author), thread.author)
  for (const r of replyRows) {
    if (r.author) userIds.set(idStr(r.author), r.author)
  }
  if (mRec) userIds.set(idStr(mRec), mRec)

  const tagIds = taggedRows.map((tg) => tg.out)

  const [
    memberRows,
    relatedRows,
    tagRows,
    activeThreads,
    activeReplies,
    activeSolutions
  ] = await db.batch(
    userIds.size > 0
      ? db
          .select('user')
          .where((u) => u.id.inside([...userIds.values()]))
          .return((u) => ({
            id: u.id,
            name: u.name,
            handle: u.handle,
            role: u.role,
            avatar: u.avatar,
            banner: u.banner,
            illustrated: u.illustrated,
            bio: u.bio,
            location: u.location,
            joined: u.joined
          }))
      : db
          .select('user')
          .limit(0)
          .return((u) => ({
            id: u.id,
            name: u.name,
            handle: u.handle,
            role: u.role,
            avatar: u.avatar,
            banner: u.banner,
            illustrated: u.illustrated,
            bio: u.bio,
            location: u.location,
            joined: u.joined
          })),
    thread?.board
      ? db
          .select('forum_thread')
          .where((t) => and(t.board.eq(thread.board), t.id.ne(tRec)))
          .orderBy((t) => t.votes, 'DESC')
          .orderBy((t) => t.created_at, 'DESC')
          .limit(4)
          .return((t) => ({ id: t.id, num: t.num, title: t.title }))
      : db
          .select('forum_thread')
          .limit(0)
          .return((t) => ({ id: t.id, num: t.num, title: t.title })),
    tagIds.length > 0
      ? db
          .select('tag')
          .where((tg) => tg.id.inside(tagIds))
          .return((tg) => ({ label: tg.label }))
      : db
          .select('tag')
          .limit(0)
          .return((tg) => ({ label: tg.label })),
    mRec
      ? db
          .select('forum_thread')
          .where((t) => t.author.eq(mRec))
          .groupAll()
          .return((t) => ({ c: count(t.id) }))
      : db.select('forum_thread').limit(0).return((t) => ({ c: count(t.id) })),
    mRec
      ? db
          .select('forum_reply')
          .where((r) => r.author.eq(mRec))
          .groupAll()
          .return((r) => ({ c: count(r.id) }))
      : db.select('forum_reply').limit(0).return((r) => ({ c: count(r.id) })),
    mRec
      ? db
          .select('forum_reply')
          .where((r) => and(r.author.eq(mRec), r.is_solution.eq(true)))
          .groupAll()
          .return((r) => ({ c: count(r.id) }))
      : db.select('forum_reply').limit(0).return((r) => ({ c: count(r.id) }))
  )

  const membersById = new Map<
    string,
    Omit<ContextMember, 'threadsCount' | 'repliesCount' | 'solutionsCount'>
  >()
  for (const u of memberRows) {
    const id = idStr(u.id)
    membersById.set(id, {
      id,
      name: u.name,
      handle: u.handle,
      role: u.role,
      avatar: u.avatar,
      banner: u.banner,
      illustrated: u.illustrated,
      bio: u.bio,
      location: u.location,
      joined: u.joined
    })
  }

  const countsByMember = new Map<
    string,
    { member: ContextMember; count: number }
  >()
  if (thread?.author) {
    addParticipant(countsByMember, membersById.get(idStr(thread.author)))
  }
  let hasSolution = false
  for (const r of replyRows) {
    addParticipant(countsByMember, membersById.get(idStr(r.author)))
    if (r.is_solution) hasSolution = true
  }

  const participants = Array.from(countsByMember.values()).sort(
    (a, b) =>
      b.count - a.count || a.member.name.localeCompare(b.member.name)
  )

  const activeBase = mRec ? membersById.get(idStr(mRec)) : undefined
  const activeMember: ContextMember | undefined = activeBase
    ? {
        ...activeBase,
        threadsCount: Number(activeThreads[0]?.c ?? 0),
        repliesCount: Number(activeReplies[0]?.c ?? 0),
        solutionsCount: Number(activeSolutions[0]?.c ?? 0)
      }
    : undefined

  return {
    totalReplies: replyRows.length,
    hasSolution,
    participants,
    relatedThreads: relatedRows.map((rt) => {
      const id = idStr(rt.id)
      return {
        id,
        num: rt.num || `#${id}`,
        title: rt.title
      }
    }),
    tags: tagRows.map((tg) => tg.label).filter(Boolean),
    activeMember
  }
}
