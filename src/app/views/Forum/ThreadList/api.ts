import { rawId, recordId, surqlBatchParams } from '#database'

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
  id?: string
  avatar?: string
  illustrated?: boolean
}

interface ThreadRowDb {
  id: string
  num?: string
  board?: string
  kind?: ThreadRowTopic['kind']
  title: string
  body?: string
  preview?: string
  author?: string
  author_obj?: {
    id?: string
    name?: string
    avatar?: string
    illustrated?: boolean
  }
  time_label?: string
  created_at?: number
  pinned?: boolean
  solved?: boolean
  unread?: boolean
  saved?: boolean
  votes?: number
  tags?: string[]
  reply_count?: number
  reply_authors?: ParticipantDb[]
}

const sortClauseByKey: Record<ForumSort, string> = {
  top: 'votes DESC, pinned DESC, created_at ASC',
  new: 'created_at DESC',
  active: 'pinned DESC, created_at ASC'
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
  const boardFilter =
    query.channel && query.channel !== 'all'
      ? recordId('forum_board', query.channel)
      : null
  const authorFilter = query.author
    ? recordId('user', query.author)
    : null
  const tagFilter = query.tag.trim().toLowerCase() || null
  const qFilter = query.q.trim().toLowerCase() || null
  const orderBy = sortClauseByKey[query.sort] ?? sortClauseByKey.active
  const params: Record<string, unknown> = {}
  const whereParts: string[] = []

  if (boardFilter) {
    params.board = boardFilter
    whereParts.push('board = $board')
  }
  if (query.status === 'unread') {
    whereParts.push('unread = true')
  } else if (query.status === 'solved') {
    whereParts.push('solved = true')
  } else if (query.status === 'saved') {
    whereParts.push('saved = true')
  }
  if (authorFilter) {
    params.author = authorFilter
    whereParts.push('author = $author')
  }
  if (tagFilter) {
    params.tag = tagFilter
    whereParts.push(
      `array::any(->tagged->tag, |$t|
        string::lowercase($t.label ?? $t.name ?? '') = $tag
        OR string::lowercase($t.slug ?? '') = $tag
        OR string::lowercase(record::id($t.id)) = $tag
      )`
    )
  }
  if (qFilter) {
    params.q = qFilter
    whereParts.push(
      `(string::lowercase(title) CONTAINS $q
        OR string::lowercase(preview ?? body ?? '') CONTAINS $q
        OR string::lowercase(num ?? '') CONTAINS $q
        OR string::lowercase(author.name ?? '') CONTAINS $q
        OR array::any(->tagged->tag, |$t|
          string::lowercase($t.label ?? $t.name ?? '') CONTAINS $q
        ))`
    )
  }

  const whereClause =
    whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : ''
  const authorStmt = authorFilter
    ? 'SELECT name FROM $author LIMIT 1;'
    : ''

  const [batch, err] = await surqlBatchParams<
    [
      { id: string; slug?: string; name?: string; label?: string }[],
      { count: number }[],
      ThreadRowDb[],
      { name?: string }[]?
    ]
  >(
    `
    SELECT id, slug, name, label
    FROM forum_board
    ORDER BY sort_order ASC;

    SELECT count() AS count
    FROM forum_thread
    WHERE unread = true
    GROUP ALL;

    SELECT
      id, num, board, kind, title, body, preview, author, time_label,
      created_at, pinned, solved, unread, saved, votes,
      author.{id, name, avatar, illustrated} AS author_obj,
      ->tagged->tag.label ?? ->tagged->tag.name AS tags,
      (SELECT count() AS c FROM forum_reply WHERE thread = $parent.id GROUP ALL)[0].c ?? 0 AS reply_count,
      array::distinct(SELECT VALUE author.{id, avatar, illustrated} FROM forum_reply WHERE thread = $parent.id) AS reply_authors
    FROM forum_thread
    ${whereClause}
    ORDER BY ${orderBy};

    ${authorStmt}
    `,
    params
  )

  if (err) {
    throw err
  }

  const [boardRows, unreadRows, threadRows, activeAuthorRows = []] = batch

  const channels: ChannelMeta[] = boardRows.map((b) => ({
    id: b.slug ?? rawId(b.id),
    label: b.name ?? b.label ?? rawId(b.id)
  }))
  const unreadTotal = Number(unreadRows[0]?.count ?? 0)
  const activeAuthorName = query.author
    ? activeAuthorRows[0]?.name
    : undefined

  const topics: ThreadRowTopic[] = threadRows.map((row) => {
    const id = rawId(row.id)
    const authorId = row.author ? rawId(row.author) : ''
    const seen = new Set<string>()
    const participants: { avatar: string; illustrated: boolean }[] = []
    if (row.author_obj) {
      seen.add(rawId(row.author_obj.id ?? authorId))
      participants.push({
        avatar: row.author_obj.avatar ?? '',
        illustrated: Boolean(row.author_obj.illustrated)
      })
    }
    for (const p of row.reply_authors ?? []) {
      const pid = rawId(p?.id)
      if (!pid || seen.has(pid)) {
        continue
      }
      seen.add(pid)
      participants.push({
        avatar: p.avatar ?? '',
        illustrated: Boolean(p.illustrated)
      })
    }

    return {
      id,
      num: row.num ?? `#${id}`,
      channel: row.board ? rawId(row.board) : 'general',
      kind: row.kind ?? 'discussion',
      title: row.title,
      preview: row.preview ?? row.body?.slice(0, 120) ?? '',
      time: row.time_label ?? 'Recently',
      pinned: Boolean(row.pinned),
      solved: Boolean(row.solved),
      unread: Boolean(row.unread),
      saved: Boolean(row.saved),
      votes: row.votes ?? 0,
      replyCount: Number(row.reply_count ?? 0),
      tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
      authorId,
      authorName: row.author_obj?.name,
      participants
    }
  })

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
