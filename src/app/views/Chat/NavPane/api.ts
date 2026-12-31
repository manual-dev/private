import { RecordId, and, getOrm, getUserEdgeTargetIds, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { toMs } from '../../../lib/format.ts'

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
  const db = await getOrm()

  const [convRows, msgRows, memberRows] = await db.batch(
    db.select('chat_channel').orderBy('sort_order', 'ASC'),
    db
      .select('chat_message')
      .orderBy('sort_order', 'ASC')
      .orderBy('created_at', 'ASC')
      .return((m) => ({
        id: m.id,
        channel: m.channel,
        body: m.body,
        mention_ids: m.mention_ids,
        created_at: m.created_at
      })),
    db.select('user').return((u) => ({
      id: u.id,
      name: u.name,
      avatar: u.avatar,
      presence: u.presence,
      illustrated: u.illustrated
    }))
  )

  const [savedMsgSet, readRows] = user
    ? await Promise.all([
        getUserEdgeTargetIds('bookmarked', user.id, 'chat_message'),
        db
          .select('read_state')
          .where((r) => r.in.eq(new RecordId('user', user.id)))
          .return((r) => ({ out: r.out, last_read_at: r.last_read_at }))
      ])
    : [new Set<string>(), []]

  const readByConv = new Map<string, number>()
  for (const r of readRows) {
    if (
      r.out instanceof RecordId &&
      String(r.out.table) !== 'chat_channel'
    ) {
      continue
    }
    readByConv.set(idStr(r.out), toMs(r.last_read_at))
  }

  const lastByConv = new Map<string, string>()
  const mentionByConv = new Set<string>()
  const savedByConv = new Set<string>()
  const unreadByConv = new Map<string, number>()

  for (const row of msgRows) {
    const convId = row.channel ? idStr(row.channel) : ''
    if (!convId) continue
    const msgId = idStr(row.id)
    const text = row.body ?? ''
    lastByConv.set(convId, text)
    if (savedMsgSet.has(msgId)) savedByConv.add(convId)
    if (user) {
      const readAt = readByConv.get(convId) ?? 0
      const createdAt = toMs(row.created_at)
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

  const all: NavConversation[] = convRows.map((row) => {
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

  const db = await getOrm()
  const uRec = new RecordId('user', user.id)
  const channels = await db
    .select('chat_channel')
    .return((c) => ({ id: c.id }))
  const now = new Date()

  for (const ch of channels) {
    await db
      .delete('read_state')
      .where((r) => and(r.in.eq(uRec), r.out.eq(ch.id as never)))
    await db
      .relate('read_state', uRec, ch.id)
      .set({ last_read_at: now })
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
  const db = await getOrm()
  await db
    .update(new RecordId('user', user.id))
    .set({
      presence: presence as
        | 'Active'
        | 'Deep focus'
        | 'In a huddle'
        | 'Away'
    })
}
