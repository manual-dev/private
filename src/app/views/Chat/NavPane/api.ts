import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

export type NavFilter = 'all' | 'unread' | 'mentions' | 'saved'

export interface NavMember {
  id: string
  name: string
  avatar: string
  presence: string
  illustrated: boolean
}

export interface NavConversation {
  id: string
  kind: 'channel' | 'dm'
  name: string
  topic: string
  memberId?: string
  unread: number
  typingText?: string
  liveHuddleCount?: number
  lastMessageText: string
  hasMention: boolean
  hasSaved: boolean
}

function matchesFilter(
  conv: NavConversation,
  filter: NavFilter,
  q: string
): boolean {
  const needle = q.trim().toLowerCase()
  if (needle) {
    const hay = `${conv.name} ${conv.topic}`.toLowerCase()
    if (!hay.includes(needle)) {
      return false
    }
  }
  if (filter === 'unread') {
    return conv.unread > 0
  }
  if (filter === 'mentions') {
    return conv.hasMention
  }
  if (filter === 'saved') {
    return conv.hasSaved
  }
  return true
}

export async function getChatNavPaneData(query: {
  filter: NavFilter
  q: string
}): Promise<{
  channels: NavConversation[]
  dms: NavConversation[]
  members: Record<string, NavMember>
  me: NavMember
  activeCount: number
  totalUnread: number
}> {
  const [
    [convRows, convErr],
    [msgRows, msgErr],
    [memberRows, memberErr]
  ] = await Promise.all([
    sql<{
      id: string
      kind: 'channel' | 'dm'
      name: string
      topic: string
      member_id: string | null
      unread: number
      typing_text: string | null
      live_huddle_count: number
    }>`
        SELECT id, kind, name, topic, member_id, unread, typing_text, live_huddle_count
        FROM chat_conversations
        ORDER BY sort_order ASC
      `,
    sql<{
      conv_id: string
      text: string
      mention_ids_json: string | null
      bookmarked: number
    }>`
        SELECT conv_id, text, mention_ids_json, bookmarked
        FROM chat_messages
        ORDER BY sort_order ASC
      `,
    sql<{
      id: string
      name: string
      avatar: string
      presence: string
      illustrated: number
    }>`SELECT id, name, avatar, presence, illustrated FROM users`
  ])

  if (convErr) {
    throw convErr
  }
  if (msgErr) {
    throw msgErr
  }
  if (memberErr) {
    throw memberErr
  }

  const lastByConv = new Map<string, string>()
  const mentionByConv = new Set<string>()
  const savedByConv = new Set<string>()

  for (const row of msgRows) {
    lastByConv.set(row.conv_id, row.text)
    if (row.bookmarked === 1) {
      savedByConv.add(row.conv_id)
    }
    const lower = row.text.toLowerCase()
    if (lower.includes('@nalvarez') || lower.includes('@nina')) {
      mentionByConv.add(row.conv_id)
    } else if (row.mention_ids_json) {
      try {
        const ids = JSON.parse(row.mention_ids_json) as string[]
        if (ids.includes(CHAT_CURRENT_USER_ID)) {
          mentionByConv.add(row.conv_id)
        }
      } catch {
        // ignore invalid JSON
      }
    }
  }

  const all: NavConversation[] = convRows.map((row) => ({
    id: row.id,
    kind: row.kind,
    name: row.name,
    topic: row.topic,
    memberId: row.member_id ?? undefined,
    unread: row.unread,
    typingText: row.typing_text ?? undefined,
    liveHuddleCount: row.live_huddle_count || undefined,
    lastMessageText: lastByConv.get(row.id) ?? '',
    hasMention: mentionByConv.has(row.id),
    hasSaved: savedByConv.has(row.id)
  }))

  const members: Record<string, NavMember> = {}
  for (const row of memberRows) {
    members[row.id] = {
      id: row.id,
      name: row.name,
      avatar: row.avatar,
      presence: row.presence,
      illustrated: row.illustrated === 1
    }
  }

  const memberList = Object.values(members)
  const me = members[CHAT_CURRENT_USER_ID] ?? memberList[0]
  const activeCount = memberList.filter(
    (m) => m.presence !== 'Away'
  ).length
  const totalUnread = all.reduce((sum, c) => sum + c.unread, 0)

  return {
    channels: all.filter(
      (c) =>
        c.kind === 'channel' &&
        matchesFilter(c, query.filter, query.q)
    ),
    dms: all.filter(
      (c) =>
        c.kind === 'dm' && matchesFilter(c, query.filter, query.q)
    ),
    members,
    me,
    activeCount,
    totalUnread
  }
}

export async function markAllRead(): Promise<void> {
  await sql`UPDATE chat_conversations SET unread = 0`
}

export async function updatePresence({
  data
}: ActionContext): Promise<void> {
  const presence =
    typeof data.presence === 'string' ? data.presence : ''
  if (
    !['Active', 'Deep focus', 'In a huddle', 'Away'].includes(
      presence
    )
  ) {
    return
  }
  await sql`
    UPDATE users SET presence = ${presence} WHERE id = ${CHAT_CURRENT_USER_ID}
  `
}
