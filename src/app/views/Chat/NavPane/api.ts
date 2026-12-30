import { asRoot, rawId, surql } from '#database'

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
    surql<{
      id: string
      kind?: string
      name: string
      topic?: string
      member_id?: string | null
      unread?: number
      typing_text?: string | null
      live_huddle_count?: number
    }>`
      SELECT id, kind, name, topic, member_id, unread, typing_text, live_huddle_count
      FROM chat_channel
      ORDER BY sort_order ASC
    `,
    surql<{
      channel?: string
      text?: string
      body?: string
      mention_ids_json?: string | null
      bookmarked?: boolean
    }>`
      SELECT channel, text, body, mention_ids_json, bookmarked
      FROM chat_message
      ORDER BY sort_order ASC, created_at ASC
    `,
    surql<{
      id: string
      name: string
      avatar?: string
      presence?: string
      illustrated?: boolean
    }>`SELECT id, name, avatar, presence, illustrated FROM user`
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
    const convId = rawId(row.channel)
    const text = row.text ?? row.body ?? ''
    if (!convId) {
      continue
    }
    lastByConv.set(convId, text)
    if (row.bookmarked) {
      savedByConv.add(convId)
    }
    const lower = text.toLowerCase()
    if (lower.includes('@nalvarez') || lower.includes('@nina')) {
      mentionByConv.add(convId)
    } else if (row.mention_ids_json) {
      try {
        const ids = JSON.parse(row.mention_ids_json) as string[]
        if (ids.includes(CHAT_CURRENT_USER_ID)) {
          mentionByConv.add(convId)
        }
      } catch {
        // ignore invalid JSON
      }
    }
  }

  const all: NavConversation[] = convRows.map((row) => {
    const id = rawId(row.id)
    return {
      id,
      kind: row.kind === 'dm' ? 'dm' : 'channel',
      name: row.name,
      topic: row.topic ?? '',
      memberId: row.member_id ?? undefined,
      unread: row.unread ?? 0,
      typingText: row.typing_text ?? undefined,
      liveHuddleCount: row.live_huddle_count || undefined,
      lastMessageText: lastByConv.get(id) ?? '',
      hasMention: mentionByConv.has(id),
      hasSaved: savedByConv.has(id)
    }
  })

  const members: Record<string, NavMember> = {}
  for (const row of memberRows) {
    const id = rawId(row.id)
    members[id] = {
      id,
      name: row.name,
      avatar: row.avatar ?? '',
      presence: row.presence ?? 'Active',
      illustrated: Boolean(row.illustrated)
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
  await asRoot(() => surql`UPDATE chat_channel SET unread = 0`)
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
  await asRoot(
    () => surql`
      UPDATE type::record('user', ${CHAT_CURRENT_USER_ID})
      SET presence = ${presence}
    `
  )
}
