import { RecordId, getSession, idStr, raw, surql } from '#database'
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

interface ThreadProjectedRow {
  id: string
  num: string
  channel: string
  kind: ThreadRowTopic['kind']
  title: string
  preview: string
  updated_at?: string | Date
  created_at?: string | Date
  pinned: boolean
  solved: boolean
  votes: number
  replyCount: number
  tags: string[]
  authorId: string
  authorName?: string
  authorAvatar?: string
  authorIllustrated?: boolean
  replyAuthors: Array<{ id?: string; avatar?: string; illustrated?: boolean }>
  saved: boolean
  unread: boolean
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
  const db = await getSession()
  const channelSlug =
    query.channel && query.channel !== 'all' ? idStr(query.channel) : ''
  const authorRec = query.author
    ? new RecordId('user', idStr(query.author))
    : null
  const tagFilter = query.tag.trim().toLowerCase()
  const qFilter = query.q.trim()
  const orderClause = raw(ORDER_BY_MAP[query.sort] ?? ORDER_BY_MAP.active)

  const [channels, threadRows, unreadRows, authorRows] = await db
    .query<
      [
        ChannelMeta[],
        ThreadProjectedRow[],
        Array<{ count: number }>,
        Array<{ name?: string }>
      ]
    >(surql`
      SELECT slug ?? record::id(id) AS id, name AS label
      FROM forum_board
      ORDER BY sort_order ASC;

      SELECT
        record::id(id) AS id,
        num,
        board.slug ?? record::id(board) AS channel,
        kind,
        title,
        preview,
        created_at,
        updated_at,
        pinned,
        solved,
        votes,
        reply_count AS replyCount,
        ->tagged->tag.label AS tags,
        record::id(author) AS authorId,
        author.name AS authorName,
        author.avatar AS authorAvatar,
        author.illustrated AS authorIllustrated,
        array::distinct(
          SELECT VALUE { id: record::id(author), avatar: author.avatar, illustrated: author.illustrated }
          FROM forum_reply
          WHERE thread = $parent.id
        ) AS replyAuthors,
        (count(SELECT id FROM bookmarked WHERE in = $auth.id AND out = $parent.id) > 0) AS saved,
        ($auth != NONE AND count(SELECT id FROM read_state WHERE in = $auth.id AND out = $parent.id) = 0) AS unread
      FROM forum_thread
      WHERE (${channelSlug} = '' OR board.slug = ${channelSlug} OR record::id(board) = ${channelSlug})
        AND (${authorRec === null} OR author = ${authorRec})
        AND (${query.status !== 'solved'} OR solved = true)
        AND (${query.status !== 'saved'} OR count(SELECT id FROM bookmarked WHERE in = $auth.id AND out = $parent.id) > 0)
        AND (${query.status !== 'unread'} OR ($auth != NONE AND count(SELECT id FROM read_state WHERE in = $auth.id AND out = $parent.id) = 0))
        AND (${tagFilter} = '' OR ${tagFilter} IN (SELECT VALUE string::lowercase(label) FROM ->tagged->tag))
        AND (${qFilter} = '' OR title @1@ ${qFilter} OR body @2@ ${qFilter} OR string::starts_with(num, ${qFilter}))
      ORDER BY ${orderClause}
      LIMIT 100;

      SELECT count() AS count
      FROM forum_thread
      WHERE $auth != NONE
        AND count(SELECT id FROM read_state WHERE in = $auth.id AND out = $parent.id) = 0
      GROUP ALL;

      SELECT name FROM user WHERE ${authorRec !== null} AND id = ${authorRec} LIMIT 1;
    `)
    .collect()

  const activeAuthorName = authorRows?.[0]?.name
  const unreadTotal = Number(unreadRows?.[0]?.count ?? 0)

  const topics: ThreadRowTopic[] = (threadRows ?? []).map((row) => {
    const seen = new Set<string>()
    const participants: { avatar: string; illustrated: boolean }[] = []
    if (row.authorId) {
      seen.add(row.authorId)
      participants.push({
        avatar: row.authorAvatar ?? '',
        illustrated: Boolean(row.authorIllustrated)
      })
    }
    for (const p of row.replyAuthors ?? []) {
      if (!p?.id || seen.has(p.id)) continue
      seen.add(p.id)
      participants.push({
        avatar: p.avatar ?? '',
        illustrated: Boolean(p.illustrated)
      })
    }

    return {
      id: row.id,
      num: row.num || `#${row.id}`,
      channel: row.channel || 'general',
      kind: row.kind ?? 'discussion',
      title: row.title,
      preview: row.preview ?? '',
      time: formatRelativeTime(row.updated_at ?? row.created_at),
      pinned: Boolean(row.pinned),
      solved: Boolean(row.solved),
      unread: Boolean(row.unread),
      saved: Boolean(row.saved),
      votes: Number(row.votes ?? 0),
      replyCount: Number(row.replyCount ?? 0),
      tags: (row.tags ?? []).filter(Boolean),
      authorId: row.authorId,
      authorName: row.authorName,
      participants
    }
  })

  const channelList = channels ?? []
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
