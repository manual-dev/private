import { sql } from '#database'

import {
  listForumChannels,
  mapForumMember,
  mapForumThreadBase,
  type ForumMemberRow,
  type ForumThreadRow
} from '../api.ts'

import type { ForumQueryState } from '../href.ts'
import type {
  ForumChannelMeta,
  ForumMember,
  ForumThread
} from '../types.ts'

export interface ForumTopicListItem extends ForumThread {
  author?: ForumMember
  participants: ForumMember[]
  replyCount: number
}

export interface ForumTopicListData {
  heading: string
  channels: ForumChannelMeta[]
  unreadTotal: number
  topics: ForumTopicListItem[]
  activeAuthor?: ForumMember
}

export async function getForumTopicListData(
  query: ForumQueryState
): Promise<ForumTopicListData> {
  const [
    channels,
    [threadRows, threadErr],
    [memberRows, memberErr],
    [tagRows, tagErr],
    [replyRows, replyErr]
  ] = await Promise.all([
    listForumChannels(),
    query.sort === 'top'
      ? sql<ForumThreadRow>`
          SELECT * FROM forum_threads
          ORDER BY votes DESC, created_at DESC
        `
      : query.sort === 'new'
        ? sql<ForumThreadRow>`
            SELECT * FROM forum_threads
            ORDER BY created_at DESC
          `
        : sql<ForumThreadRow>`
            SELECT * FROM forum_threads
            ORDER BY pinned DESC, created_at DESC
          `,
    sql<ForumMemberRow>`SELECT * FROM forum_members`,
    sql<{ thread_id: string; tag: string }>`
      SELECT thread_id, tag FROM forum_thread_tags
    `,
    sql<{ thread_id: string; author_id: string }>`
      SELECT thread_id, author_id FROM forum_replies
    `
  ])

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

  const membersById = new Map<string, ForumMember>()
  for (const row of memberRows) {
    membersById.set(row.id, mapForumMember(row))
  }

  const tagsByThread = new Map<string, string[]>()
  for (const row of tagRows) {
    const list = tagsByThread.get(row.thread_id) ?? []
    list.push(row.tag)
    tagsByThread.set(row.thread_id, list)
  }

  const repliesByThread = new Map<string, number>()
  const participantIdsByThread = new Map<string, Set<string>>()
  for (const row of replyRows) {
    repliesByThread.set(
      row.thread_id,
      (repliesByThread.get(row.thread_id) ?? 0) + 1
    )
    const set = participantIdsByThread.get(row.thread_id) ?? new Set<string>()
    set.add(row.author_id)
    participantIdsByThread.set(row.thread_id, set)
  }

  let unreadTotal = 0
  const allTopics: ForumTopicListItem[] = threadRows.map((row) => {
    const base = mapForumThreadBase(row)
    if (base.unread) {
      unreadTotal += 1
    }

    const tags = tagsByThread.get(row.id) ?? []
    const participantIds = new Set<string>([row.author_id])
    for (const pid of participantIdsByThread.get(row.id) ?? []) {
      participantIds.add(pid)
    }

    const participants: ForumMember[] = []
    for (const pid of participantIds) {
      const m = membersById.get(pid)
      if (m) {
        participants.push(m)
      }
    }

    return {
      ...base,
      tags,
      author: membersById.get(row.author_id),
      participants,
      replyCount: repliesByThread.get(row.id) ?? 0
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

    const authorName = t.author?.name.toLowerCase() ?? ''
    return (
      t.title.toLowerCase().includes(q) ||
      t.preview.toLowerCase().includes(q) ||
      t.num.toLowerCase().includes(q) ||
      authorName.includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q))
    )
  })

  const activeAuthor = query.author ? membersById.get(query.author) : undefined
  const activeChannel = channels.find((c) => c.id === query.channel)
  const heading = activeAuthor
    ? activeAuthor.name
    : query.tag
      ? `#${query.tag}`
      : query.channel !== 'all'
        ? (activeChannel?.label ?? query.channel)
        : 'Discussions'

  return {
    heading,
    channels,
    unreadTotal,
    topics: filtered,
    activeAuthor
  }
}
