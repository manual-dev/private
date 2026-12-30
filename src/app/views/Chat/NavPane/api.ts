import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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
    if (!hay.includes(needle)) return false
  }
  if (filter === 'unread') return conv.unread > 0
  if (filter === 'mentions') return conv.hasMention
  if (filter === 'saved') return conv.hasSaved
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
  const user = await getCurrentUser()
  const db = await getSession()

  const [convRows, msgRows, memberRows, savedRows, readRows] = await db
    .query<
      [
        Array<{
          id: RecordId
          kind?: string
          name: string
          topic?: string
          member_id?: RecordId | null
          typing_text?: string | null
          live_huddle_count?: number
        }>,
        Array<{
          id: RecordId
          channel?: RecordId
          body?: string
          mention_ids?: string[]
          created_at?: string
        }>,
        Array<{
          id: RecordId
          name: string
          avatar?: string
          presence?: string
          illustrated?: boolean
        }>,
        Array<{ out: RecordId }>,
        Array<{ out: RecordId; last_read_at?: string }>
      ]
    >(surql`
      SELECT id, kind, name, topic, member_id, typing_text, live_huddle_count
      FROM chat_channel
      ORDER BY sort_order ASC;

      SELECT id, channel, body, mention_ids, created_at
      FROM chat_message
      ORDER BY sort_order ASC, created_at ASC;

      SELECT id, name, avatar, presence, illustrated FROM user;

      ${
        user
          ? surql`SELECT out FROM bookmarked WHERE in = $auth.id AND record::tb(out) = 'chat_message';`
          : surql`RETURN [];`
      }

      ${
        user
          ? surql`SELECT out, last_read_at FROM read_state WHERE in = $auth.id AND record::tb(out) = 'chat_channel';`
          : surql`RETURN [];`
      }
    `)
    .collect()

  const savedMsgSet = new Set((savedRows ?? []).map((r) => idStr(r.out)))
  const readByConv = new Map(
    (readRows ?? []).map((r) => [
      idStr(r.out),
      r.last_read_at ? Date.parse(String(r.last_read_at)) : 0
    ])
  )

  const lastByConv = new Map<string, string>()
  const mentionByConv = new Set<string>()
  const savedByConv = new Set<string>()
  const unreadByConv = new Map<string, number>()

  for (const row of msgRows ?? []) {
    const convId = row.channel ? idStr(row.channel) : ''
    if (!convId) continue
    const msgId = idStr(row.id)
    const text = row.body ?? ''
    lastByConv.set(convId, text)
    if (savedMsgSet.has(msgId)) savedByConv.add(convId)
    if (user) {
      const readAt = readByConv.get(convId) ?? 0
      const createdAt = row.created_at
        ? Date.parse(String(row.created_at))
        : 0
      if (readAt > 0 && createdAt > readAt) {
        unreadByConv.set(convId, (unreadByConv.get(convId) ?? 0) + 1)
      }
      const lower = text.toLowerCase()
      const handleLower = user.handle.toLowerCase()
      if (
        (handleLower && lower.includes(handleLower)) ||
        (Array.isArray(row.mention_ids) && row.mention_ids.includes(user.id))
      ) {
        mentionByConv.add(convId)
      }
    }
  }

  const all: NavConversation[] = (convRows ?? []).map((row) => {
    const id = idStr(row.id)
    return {
      id,
      kind: row.kind === 'dm' ? 'dm' : 'channel',
      name: row.name,
      topic: row.topic ?? '',
      memberId: row.member_id ? idStr(row.member_id) : undefined,
      unread: unreadByConv.get(id) ?? 0,
      typingText: row.typing_text ?? undefined,
      liveHuddleCount: row.live_huddle_count || undefined,
      lastMessageText: lastByConv.get(id) ?? '',
      hasMention: mentionByConv.has(id),
      hasSaved: savedByConv.has(id)
    }
  })

  const members: Record<string, NavMember> = {}
  for (const row of memberRows ?? []) {
    const id = idStr(row.id)
    members[id] = {
      id,
      name: row.name,
      avatar: row.avatar ?? '',
      presence: row.presence ?? 'Active',
      illustrated: Boolean(row.illustrated)
    }
  }

  const memberList = Object.values(members)
  const me: NavMember =
    (user && members[user.id]) ||
    memberList[0] || {
      id: '',
      name: 'Guest',
      avatar: '',
      presence: 'Away',
      illustrated: true
    }
  const activeCount = memberList.filter(
    (m) => m.presence !== 'Away'
  ).length
  const totalUnread = all.reduce((sum, c) => sum + c.unread, 0)

  return {
    channels: all.filter(
      (c) =>
        c.kind === 'channel' && matchesFilter(c, query.filter, query.q)
    ),
    dms: all.filter(
      (c) => c.kind === 'dm' && matchesFilter(c, query.filter, query.q)
    ),
    members,
    me,
    activeCount,
    totalUnread
  }
}

export async function markAllRead(): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const [channels] = await db
    .query<[Array<{ id: RecordId }>]>(surql`SELECT id FROM chat_channel`)
    .collect()

  for (const ch of channels ?? []) {
    await db
      .query(surql`
        DELETE read_state WHERE in = ${uRec} AND out = ${ch.id};
        RELATE ${uRec}->read_state->${ch.id} SET last_read_at = time::now();
      `)
      .collect()
  }
}

export async function updatePresence({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const presence =
    typeof data.presence === 'string' ? data.presence : ''
  if (
    !['Active', 'Deep focus', 'In a huddle', 'Away'].includes(presence)
  ) {
    return
  }
  const db = await getSession()
  await db
    .query(surql`
      UPDATE ${new RecordId('user', user.id)}
      SET presence = ${presence}
    `)
    .collect()
}
