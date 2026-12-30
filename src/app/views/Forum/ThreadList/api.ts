import { RecordId, getSession, idStr, raw, surql } from '#database'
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

const ORDER_BY_MAP: Record<ForumSort, string> = {
  active: 'pinned DESC, updated_at DESC',
  top: 'votes DESC, pinned DESC, updated_at DESC',
  new: 'created_at DESC'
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

  const [boardRows, totalRows, readRows, savedRows] = await db
    .query<
      [
        Array<{ id: RecordId; slug?: string; name?: string }>,
        Array<{ count: number }>,
        Array<{ out: RecordId }>,
        Array<{ out: RecordId }>
      ]
    >(surql`
      SELECT id, slug, name FROM forum_board ORDER BY sort_order ASC;
      SELECT count() AS count FROM forum_thread GROUP ALL;
      ${
        user
          ? surql`SELECT out FROM read_state WHERE in = $auth.id AND record::tb(out) = 'forum_thread';`
          : surql`SELECT [] AS out FROM [];`
      }
      ${
        user
          ? surql`SELECT out FROM bookmarked WHERE in = $auth.id AND record::tb(out) = 'forum_thread';`
          : surql`SELECT [] AS out FROM [];`
      }
    `)
    .collect()

  const readSet = new Set(
    user ? (readRows ?? []).map((r) => idStr(r.out)) : []
  )
  const savedSet = new Set(
    user ? (savedRows ?? []).map((r) => idStr(r.out)) : []
  )

  const channels: ChannelMeta[] = (boardRows ?? []).map((b) => ({
    id: b.slug ?? idStr(b.id),
    label: b.name ?? idStr(b.id)
  }))

  const boardFilterRec =
    query.channel && query.channel !== 'all'
      ? (boardRows ?? []).find(
          (b) => (b.slug ?? idStr(b.id)) === idStr(query.channel)
        )?.id ?? new RecordId('forum_board', idStr(query.channel))
      : null
  const authorFilterRec = query.author
    ? new RecordId('user', idStr(query.author))
    : null
  const tagFilter = query.tag.trim().toLowerCase() || null
  const qFilter = query.q.trim().toLowerCase() || null

  const orderClause = raw(ORDER_BY_MAP[query.sort] ?? ORDER_BY_MAP.active)

  const [threadRows, activeAuthorRows] = await db
    .query<[ThreadRowDb[], Array<{ name?: string }>]>(surql`
      SELECT
        id, num, board, kind, title, preview, author,
        created_at, updated_at, pinned, solved, votes, reply_count,
        author.{id, name, avatar, illustrated} AS author_obj,
        ->tagged->tag.label AS tags,
        array::distinct(SELECT VALUE author.{id, avatar, illustrated} FROM forum_reply WHERE thread = $parent.id) AS reply_authors
      FROM forum_thread
      WHERE (${boardFilterRec === null} OR board = ${boardFilterRec})
        AND (${authorFilterRec === null} OR author = ${authorFilterRec})
        AND (${query.status !== 'solved'} OR solved = true)
        AND (${tagFilter === null} OR string::lowercase(${tagFilter}) IN (SELECT VALUE string::lowercase(label) FROM ->tagged->tag))
        AND (
          ${qFilter === null}
          OR string::contains(string::lowercase(title), ${qFilter ?? ''})
          OR string::contains(string::lowercase(preview ?? ''), ${qFilter ?? ''})
          OR string::contains(string::lowercase(num ?? ''), ${qFilter ?? ''})
        )
      ORDER BY ${orderClause}
      LIMIT 100;

      ${
        authorFilterRec
          ? surql`SELECT name FROM ${authorFilterRec} LIMIT 1;`
          : surql`SELECT [] AS name FROM [];`
      }
    `)
    .collect()

  const activeAuthorName = authorFilterRec
    ? activeAuthorRows?.[0]?.name
    : undefined

  const totalThreadCount = Number(totalRows?.[0]?.count ?? 0)
  const unreadTotal = user ? Math.max(0, totalThreadCount - readSet.size) : 0

  let topics: ThreadRowTopic[] = (threadRows ?? []).map((row) => {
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
      preview: row.preview ?? '',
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

  if (query.status === 'unread') {
    topics = topics.filter((t) => t.unread)
  } else if (query.status === 'saved') {
    topics = topics.filter((t) => t.saved)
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
