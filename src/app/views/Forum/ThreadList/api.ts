import { rawId, surql } from '#database'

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
  num?: string
  board?: string
  kind?: ThreadRowTopic['kind']
  title: string
  body?: string
  preview?: string
  author?: string
  time_label?: string
  created_at?: number
  pinned?: boolean
  solved?: boolean
  unread?: boolean
  saved?: boolean
  votes?: number
}

interface MemberDb {
  id: string
  name: string
  avatar?: string
  illustrated?: boolean
}

function queryForumThreadsBySort(sort: ForumSort) {
  if (sort === 'top') {
    return surql<ThreadRowDb>`
      SELECT
        id, num, board, kind, title, body, preview, author, time_label,
        created_at, pinned, solved, unread, saved, votes
      FROM forum_thread
      ORDER BY votes DESC, pinned DESC, created_at ASC
    `
  }
  if (sort === 'new') {
    return surql<ThreadRowDb>`
      SELECT
        id, num, board, kind, title, body, preview, author, time_label,
        created_at, pinned, solved, unread, saved, votes
      FROM forum_thread
      ORDER BY created_at DESC
    `
  }
  return surql<ThreadRowDb>`
    SELECT
      id, num, board, kind, title, body, preview, author, time_label,
      created_at, pinned, solved, unread, saved, votes
    FROM forum_thread
    ORDER BY pinned DESC, created_at ASC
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
    [boardRows, channelErr],
    [threadRows, threadErr],
    [memberRows, memberErr],
    [tagRows, tagErr],
    [replyRows, replyErr]
  ] = await Promise.all([
    surql<{ id: string; slug?: string; name?: string; label?: string }>`
      SELECT id, slug, name, label FROM forum_board ORDER BY sort_order ASC
    `,
    queryForumThreadsBySort(query.sort),
    surql<MemberDb>`SELECT id, name, avatar, illustrated FROM user`,
    surql<{ in?: string; out?: string; tag_name?: string }>`
      SELECT in, out, out.name AS tag_name FROM tagged
    `,
    surql<{
      thread?: string
      author?: string
    }>`
      SELECT thread, author FROM forum_reply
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

  const channelRows: ChannelMeta[] = boardRows.map((b) => ({
    id: b.slug ?? rawId(b.id),
    label: b.name ?? b.label ?? rawId(b.id)
  }))

  const membersById = new Map<string, MemberDb>()
  for (const row of memberRows) {
    membersById.set(rawId(row.id), row)
  }

  const tagsByThread = new Map<string, string[]>()
  for (const row of tagRows) {
    const threadId = rawId(row.in)
    const tagName = row.tag_name ?? rawId(row.out)
    if (!threadId || !tagName) {
      continue
    }
    const list = tagsByThread.get(threadId) ?? []
    list.push(tagName)
    tagsByThread.set(threadId, list)
  }

  const repliesByThread = new Map<string, number>()
  const participantIdsByThread = new Map<string, Set<string>>()
  for (const row of replyRows) {
    const threadId = rawId(row.thread)
    if (!threadId) {
      continue
    }
    repliesByThread.set(
      threadId,
      (repliesByThread.get(threadId) ?? 0) + 1
    )
    if (row.author) {
      const set =
        participantIdsByThread.get(threadId) ?? new Set<string>()
      set.add(rawId(row.author))
      participantIdsByThread.set(threadId, set)
    }
  }

  let unreadTotal = 0
  const allTopics: (ThreadRowTopic & { authorId: string })[] =
    threadRows.map((row) => {
      const id = rawId(row.id)
      const authorId = row.author ? rawId(row.author) : ''
      if (row.unread) {
        unreadTotal += 1
      }
      const tags = tagsByThread.get(id) ?? []
      const participantIds = new Set<string>([authorId])
      for (const pid of participantIdsByThread.get(id) ?? []) {
        participantIds.add(pid)
      }
      const participants: { avatar: string; illustrated: boolean }[] =
        []
      for (const pid of participantIds) {
        const m = membersById.get(pid)
        if (m) {
          participants.push({
            avatar: m.avatar ?? '',
            illustrated: Boolean(m.illustrated)
          })
        }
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
        replyCount: repliesByThread.get(id) ?? 0,
        tags,
        authorId,
        authorName: membersById.get(authorId)?.name,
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
