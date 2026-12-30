import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatRelativeTime } from '../../../lib/format.ts'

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

interface ParticipantDb {
  id?: RecordId
  avatar?: string
  illustrated?: boolean
}

interface ThreadRowDb {
  id: RecordId
  num?: string
  board?: RecordId
  kind?: ThreadRowTopic['kind']
  title: string
  body?: string
  preview?: string
  author?: RecordId
  author_obj?: {
    id?: RecordId
    name?: string
    avatar?: string
    illustrated?: boolean
  }
  created_at?: string
  updated_at?: string
  pinned?: boolean
  solved?: boolean
  votes?: number
  tags?: string[]
  reply_count?: number
  reply_authors?: ParticipantDb[]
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
  const user = await getCurrentUser()
  const db = await getSession()
  const uRec = user
    ? new RecordId('user', user.id)
    : new RecordId('user', '__guest__')
  const authorFilter = query.author
    ? new RecordId('user', idStr(query.author))
    : null

  const [
    boardRows,
    threadRows,
    readRows,
    savedRows,
    activeAuthorRows
  ] = await db
    .query<
      [
        Array<{ id: RecordId; slug?: string; name?: string }>,
        ThreadRowDb[],
        Array<{ out: RecordId }>,
        Array<{ out: RecordId }>,
        Array<{ name?: string }>
      ]
    >(surql`
      SELECT id, slug, name FROM forum_board ORDER BY sort_order ASC;

      SELECT
        id, num, board, kind, title, body, preview, author,
        created_at, updated_at, pinned, solved, votes, reply_count,
        author.{id, name, avatar, illustrated} AS author_obj,
        ->tagged->tag.label AS tags,
        array::distinct(SELECT VALUE author.{id, avatar, illustrated} FROM forum_reply WHERE thread = $parent.id) AS reply_authors
      FROM forum_thread
      ORDER BY pinned DESC, updated_at DESC;

      SELECT out FROM read_state
      WHERE in = ${uRec} AND record::tb(out) = 'forum_thread';

      SELECT out FROM bookmarked
      WHERE in = ${uRec} AND record::tb(out) = 'forum_thread';

      SELECT name FROM ${authorFilter ?? new RecordId('user', '__none__')} LIMIT 1;
    `)
    .collect()

  const readSet = new Set((readRows ?? []).map((r) => idStr(r.out)))
  const savedSet = new Set((savedRows ?? []).map((r) => idStr(r.out)))

  const channels: ChannelMeta[] = (boardRows ?? []).map((b) => ({
    id: b.slug ?? idStr(b.id),
    label: b.name ?? idStr(b.id)
  }))

  const activeAuthorName = query.author
    ? activeAuthorRows?.[0]?.name
    : undefined

  const boardFilter =
    query.channel && query.channel !== 'all' ? idStr(query.channel) : null
  const authorIdFilter = query.author ? idStr(query.author) : null
  const tagFilter = query.tag.trim().toLowerCase() || null
  const qFilter = query.q.trim().toLowerCase() || null

  const allTopics: ThreadRowTopic[] = (threadRows ?? []).map((row) => {
    const id = idStr(row.id)
    const authorId = row.author ? idStr(row.author) : ''
    const seen = new Set<string>()
    const participants: { avatar: string; illustrated: boolean }[] = []
    if (row.author_obj) {
      seen.add(idStr(row.author_obj.id ?? authorId))
      participants.push({
        avatar: row.author_obj.avatar ?? '',
        illustrated: Boolean(row.author_obj.illustrated)
      })
    }
    for (const p of row.reply_authors ?? []) {
      const pid = idStr(p?.id)
      if (!pid || seen.has(pid)) continue
      seen.add(pid)
      participants.push({
        avatar: p.avatar ?? '',
        illustrated: Boolean(p.illustrated)
      })
    }

    return {
      id,
      num: row.num ?? `#${id}`,
      channel: row.board ? idStr(row.board) : 'general',
      kind: row.kind ?? 'discussion',
      title: row.title,
      preview: row.preview ?? row.body?.slice(0, 120) ?? '',
      time: formatRelativeTime(row.updated_at ?? row.created_at),
      pinned: Boolean(row.pinned),
      solved: Boolean(row.solved),
      unread: Boolean(user && !readSet.has(id)),
      saved: Boolean(user && savedSet.has(id)),
      votes: Number(row.votes ?? 0),
      replyCount: Number(row.reply_count ?? 0),
      tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
      authorId,
      authorName: row.author_obj?.name,
      participants
    }
  })

  const unreadTotal = allTopics.filter((t) => t.unread).length

  let topics = allTopics.filter((t) => {
    if (boardFilter && t.channel !== boardFilter) return false
    if (query.status === 'unread' && !t.unread) return false
    if (query.status === 'solved' && !t.solved) return false
    if (query.status === 'saved' && !t.saved) return false
    if (authorIdFilter && t.authorId !== authorIdFilter) return false
    if (
      tagFilter &&
      !t.tags.some((tag) => tag.toLowerCase() === tagFilter)
    ) {
      return false
    }
    if (qFilter) {
      const hay =
        `${t.title} ${t.preview} ${t.num} ${t.authorName ?? ''} ${t.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(qFilter)) return false
    }
    return true
  })

  if (query.sort === 'top') {
    topics = [...topics].sort(
      (a, b) => b.votes - a.votes || Number(b.pinned) - Number(a.pinned)
    )
  } else if (query.sort === 'new') {
    // already ordered by updated_at DESC; keep pinned neutral for 'new'
  } else {
    topics = [...topics].sort(
      (a, b) => Number(b.pinned) - Number(a.pinned)
    )
  }

  const activeChannel = channels.find((c) => c.id === query.channel)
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
    channels,
    unreadTotal,
    topics,
    activeAuthorName
  }
}
