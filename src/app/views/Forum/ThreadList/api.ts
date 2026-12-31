import { getSession, surql } from '#database'
import { getOrm, getUserEdgeTargetIds, idStr, toRecordId } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatRelativeTime, toMs } from '../../../lib/format.ts'

import type { RecordId } from '#db'
import type { ThreadRowTopic } from './ThreadRow/index.tsx'

export type ForumStatusFilter = 'all' | 'unread' | 'solved' | 'saved'
export type ForumSort = 'active' | 'top' | 'new'

export interface ThreadListQuery {
  channel: string
  status: ForumStatusFilter
  sort: ForumSort
  q: string
  tag: string
  author: string
}

export interface ChannelMeta {
  id: string
  label: string
}

export async function getForumTopicListData(
  query: ThreadListQuery
): Promise<{
  heading: string
  channels: ChannelMeta[]
  unreadTotal: number
  topics: ThreadRowTopic[]
  activeAuthorName?: string
}> {
  const [user, db] = await Promise.all([getCurrentUser(), getOrm()])
  const channelSlug =
    query.channel && query.channel !== 'all' ? idStr(query.channel) : ''
  const authorRec = query.author ? toRecordId('user', query.author) : null
  const tagFilter = query.tag.trim().toLowerCase()
  const qFilter = query.q.trim()

  const [[boards, threads, allReplies, taggedEdges, allTags, authorRows], savedIds, readStateRows, bm25MatchIds] =
    await Promise.all([
      db.batch(
        db
          .select('forum_board')
          .orderBy((b) => b.sort_order, 'ASC')
          .return((b) => ({ id: b.id, slug: b.slug, name: b.name })),
        db
          .select('forum_thread')
          .limit(200)
          .return((t) => ({
            id: t.id,
            num: t.num,
            board: t.board,
            author: t.author,
            kind: t.kind,
            title: t.title,
            preview: t.preview,
            created_at: t.created_at,
            updated_at: t.updated_at,
            pinned: t.pinned,
            solved: t.solved,
            votes: t.votes,
            reply_count: t.reply_count
          })),
        db
          .select('forum_reply')
          .return((r) => ({ thread: r.thread, author: r.author })),
        db
          .select('tagged')
          .return((tg) => ({ in: tg.in, out: tg.out })),
        db
          .select('tag')
          .return((tg) => ({ id: tg.id, label: tg.label })),
        authorRec
          ? db
              .select('user')
              .where((u) => u.id.eq(authorRec))
              .limit(1)
              .return((u) => ({ name: u.name }))
          : db.select('user').limit(0).return((u) => ({ name: u.name }))
      ),
      user
        ? getUserEdgeTargetIds('bookmarked', user.id, 'forum_thread')
        : Promise.resolve(new Set<string>()),
      user
        ? db
            .select('read_state')
            .where((r) => r.in.eq(toRecordId('user', user.id) as never))
            .return((r) => ({ out: r.out }))
        : Promise.resolve([]),
      // BM25 fulltext search (@1@ / @2@) has no Surqlize operator — isolated strictly to non-empty query branch.
      qFilter
        ? (async () => {
            const session = await getSession()
            const [rows] = await session
              .query<[Array<{ id: RecordId }>]>(surql`
                SELECT id FROM forum_thread
                WHERE title @1@ ${qFilter}
                   OR body @2@ ${qFilter}
                   OR string::starts_with(num, ${qFilter})
              `)
              .collect()
            return new Set((rows ?? []).map((r) => idStr(r.id)))
          })()
        : Promise.resolve<Set<string> | null>(null)
    ])

  const readIds = new Set<string>()
  for (const r of readStateRows) {
    if (
      r.out instanceof Object &&
      'table' in r.out &&
      String(r.out.table) !== 'forum_thread'
    ) {
      continue
    }
    const id = idStr(r.out)
    if (id) readIds.add(id)
  }

  const boardById = new Map(
    boards.map((b) => [idStr(b.id), { id: b.slug || idStr(b.id), label: b.name }])
  )
  const tagLabelById = new Map(allTags.map((tg) => [idStr(tg.id), tg.label]))
  const tagsByThread = new Map<string, string[]>()
  for (const tg of taggedEdges) {
    const tid = idStr(tg.in)
    const label = tagLabelById.get(idStr(tg.out))
    if (!tid || !label) continue
    const list = tagsByThread.get(tid) ?? []
    list.push(label)
    tagsByThread.set(tid, list)
  }

  const userRecs = new Map<string, (typeof threads)[number]['author']>()
  for (const t of threads) userRecs.set(idStr(t.author), t.author)
  for (const r of allReplies) userRecs.set(idStr(r.author), r.author)

  const users =
    userRecs.size > 0
      ? await db
          .select('user')
          .where((u) => u.id.inside([...userRecs.values()]))
          .return((u) => ({
            id: u.id,
            name: u.name,
            avatar: u.avatar,
            illustrated: u.illustrated
          }))
      : []
  const userById = new Map(users.map((u) => [idStr(u.id), u]))

  const replyAuthorsByThread = new Map<string, Set<string>>()
  for (const r of allReplies) {
    const tid = idStr(r.thread)
    const aid = idStr(r.author)
    if (!tid || !aid) continue
    const set = replyAuthorsByThread.get(tid) ?? new Set<string>()
    set.add(aid)
    replyAuthorsByThread.set(tid, set)
  }

  const unreadTotal = user
    ? threads.filter((t) => !readIds.has(idStr(t.id))).length
    : 0

  const filtered = threads.filter((t) => {
    const tid = idStr(t.id)
    const boardId = idStr(t.board)
    const boardSlug = boardById.get(boardId)?.id ?? boardId
    if (channelSlug && boardSlug !== channelSlug && boardId !== channelSlug) {
      return false
    }
    if (authorRec && idStr(t.author) !== idStr(authorRec)) return false
    if (query.status === 'solved' && !t.solved) return false
    if (query.status === 'saved' && !savedIds.has(tid)) return false
    if (query.status === 'unread' && (!user || readIds.has(tid))) return false
    if (tagFilter) {
      const tags = tagsByThread.get(tid) ?? []
      if (!tags.some((label) => label.toLowerCase() === tagFilter)) return false
    }
    if (bm25MatchIds && !bm25MatchIds.has(tid)) return false
    return true
  })

  filtered.sort((a, b) => {
    const aPin = a.pinned ? 1 : 0
    const bPin = b.pinned ? 1 : 0
    const aUpd = toMs(a.updated_at ?? a.created_at)
    const bUpd = toMs(b.updated_at ?? b.created_at)
    switch (query.sort) {
      case 'top':
        return (
          Number(b.votes ?? 0) - Number(a.votes ?? 0) ||
          bPin - aPin ||
          bUpd - aUpd
        )
      case 'new':
        return toMs(b.created_at) - toMs(a.created_at)
      default:
        return bPin - aPin || bUpd - aUpd
    }
  })

  const topics: ThreadRowTopic[] = filtered.slice(0, 100).map((row) => {
    const tid = idStr(row.id)
    const authorId = idStr(row.author)
    const author = userById.get(authorId)
    const seen = new Set<string>()
    const participants: { avatar: string; illustrated: boolean }[] = []
    if (authorId && author) {
      seen.add(authorId)
      participants.push({
        avatar: author.avatar,
        illustrated: Boolean(author.illustrated)
      })
    }
    for (const pid of replyAuthorsByThread.get(tid) ?? []) {
      if (seen.has(pid)) continue
      seen.add(pid)
      const p = userById.get(pid)
      if (p) {
        participants.push({
          avatar: p.avatar,
          illustrated: Boolean(p.illustrated)
        })
      }
    }

    const boardInfo = boardById.get(idStr(row.board))
    return {
      id: tid,
      num: row.num || `#${tid}`,
      channel: boardInfo?.id || 'general',
      kind: row.kind ?? 'discussion',
      title: row.title,
      preview: row.preview ?? '',
      time: formatRelativeTime(row.updated_at ?? row.created_at),
      pinned: Boolean(row.pinned),
      solved: Boolean(row.solved),
      unread: Boolean(user) && !readIds.has(tid),
      saved: savedIds.has(tid),
      votes: Number(row.votes ?? 0),
      replyCount: Number(row.reply_count ?? 0),
      tags: tagsByThread.get(tid) ?? [],
      authorId,
      authorName: author?.name,
      participants
    }
  })

  const channelList: ChannelMeta[] = boards.map((b) => ({
    id: b.slug || idStr(b.id),
    label: b.name
  }))
  const activeAuthorName = authorRows[0]?.name
  const activeChannel = channelList.find((c) => c.id === query.channel)
  let heading = 'Discussions'
  if (activeAuthorName) {
    heading = activeAuthorName
  } else if (query.tag) {
    heading = `#${query.tag}`
  } else if (query.channel !== 'all') {
    heading = activeChannel?.label ?? query.channel
  }

  return {
    heading,
    channels: channelList,
    unreadTotal,
    topics,
    activeAuthorName
  }
}
