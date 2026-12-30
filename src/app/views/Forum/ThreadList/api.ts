import { sql } from '#database'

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

interface ThreadRowDb {
  id: string
  num: string
  channel_id: string
  kind: ThreadRowTopic['kind']
  title: string
  preview: string
  author_id: string
  time_label: string
  pinned: number
  solved: number
  unread: number
  saved: number
  votes: number
}

interface MemberDb {
  id: string
  name: string
  avatar: string
  illustrated: number
}

function queryForumThreadsBySort(sort: ForumSort) {
  if (sort === 'top') {
    return sql<ThreadRowDb>`
      SELECT
        id, num, channel_id, kind, title, preview, author_id, time_label,
        pinned, solved, unread, saved, votes
      FROM forum_threads
      ORDER BY votes DESC, pinned DESC, rowid ASC
    `
  }
  if (sort === 'new') {
    return sql<ThreadRowDb>`
      SELECT
        id, num, channel_id, kind, title, preview, author_id, time_label,
        pinned, solved, unread, saved, votes
      FROM forum_threads
      ORDER BY rowid DESC
    `
  }
  return sql<ThreadRowDb>`
    SELECT
      id, num, channel_id, kind, title, preview, author_id, time_label,
      pinned, solved, unread, saved, votes
    FROM forum_threads
    ORDER BY pinned DESC, rowid ASC
  `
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
  const [
    [channelRows, channelErr],
    [threadRows, threadErr],
    [memberRows, memberErr],
    [tagRows, tagErr],
    [replyRows, replyErr]
  ] = await Promise.all([
    sql<ChannelMeta>`
      SELECT id, label FROM forum_channels ORDER BY sort_order ASC
    `,
    queryForumThreadsBySort(query.sort),
    sql<MemberDb>`SELECT id, name, avatar, illustrated FROM users`,
    sql<{ thread_id: string; tag: string }>`
      SELECT thread_id, tag FROM forum_thread_tags
    `,
    sql<{
      thread_id: string
      reply_count: number
      author_ids: string | null
    }>`
      SELECT
        thread_id,
        COUNT(*) AS reply_count,
        GROUP_CONCAT(DISTINCT author_id) AS author_ids
      FROM forum_replies
      GROUP BY thread_id
    `
  ])

  if (channelErr) {
    throw channelErr
  }
  if (threadErr) {
    throw threadErr
  }
  if (memberErr) {
    throw memberErr
  }
  if (tagErr) {
    throw tagErr
  }
  if (replyErr) {
    throw replyErr
  }

  const membersById = new Map<string, MemberDb>()
  for (const row of memberRows) {
    membersById.set(row.id, row)
  }

  const tagsByThread = new Map<string, string[]>()
  for (const row of tagRows) {
    const list = tagsByThread.get(row.thread_id) ?? []
    list.push(row.tag)
    tagsByThread.set(row.thread_id, list)
  }

  const repliesByThread = new Map<string, number>()
  const participantIdsByThread = new Map<string, string[]>()
  for (const row of replyRows) {
    repliesByThread.set(row.thread_id, Number(row.reply_count))
    if (row.author_ids) {
      participantIdsByThread.set(
        row.thread_id,
        row.author_ids.split(',')
      )
    }
  }

  let unreadTotal = 0
  const allTopics: (ThreadRowTopic & { authorId: string })[] =
    threadRows.map((row) => {
      if (row.unread === 1) {
        unreadTotal += 1
      }
      const tags = tagsByThread.get(row.id) ?? []
      const participantIds = new Set<string>([row.author_id])
      for (const pid of participantIdsByThread.get(row.id) ?? []) {
        participantIds.add(pid)
      }
      const participants: { avatar: string; illustrated: boolean }[] =
        []
      for (const pid of participantIds) {
        const m = membersById.get(pid)
        if (m) {
          participants.push({
            avatar: m.avatar,
            illustrated: m.illustrated === 1
          })
        }
      }
      return {
        id: row.id,
        num: row.num,
        channel: row.channel_id,
        kind: row.kind,
        title: row.title,
        preview: row.preview,
        time: row.time_label,
        pinned: row.pinned === 1,
        solved: row.solved === 1,
        unread: row.unread === 1,
        saved: row.saved === 1,
        votes: row.votes,
        replyCount: repliesByThread.get(row.id) ?? 0,
        tags,
        authorId: row.author_id,
        authorName: membersById.get(row.author_id)?.name,
        participants
      }
    })

  const q = query.q.toLowerCase()
  const filtered = allTopics.filter((t) => {
    if (query.channel !== 'all' && t.channel !== query.channel) {
      return false
    }
    if (query.status === 'unread' && !t.unread) {
      return false
    }
    if (query.status === 'solved' && !t.solved) {
      return false
    }
    if (query.status === 'saved' && !t.saved) {
      return false
    }
    if (query.author && t.authorId !== query.author) {
      return false
    }
    if (query.tag && !t.tags.includes(query.tag)) {
      return false
    }
    if (!q) {
      return true
    }
    const authorName = t.authorName?.toLowerCase() ?? ''
    return (
      t.title.toLowerCase().includes(q) ||
      t.preview.toLowerCase().includes(q) ||
      t.num.toLowerCase().includes(q) ||
      authorName.includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q))
    )
  })

  const activeAuthorName = query.author
    ? membersById.get(query.author)?.name
    : undefined
  const activeChannel = channelRows.find(
    (c) => c.id === query.channel
  )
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
    channels: channelRows,
    unreadTotal,
    topics: filtered,
    activeAuthorName
  }
}
