import { sql } from '#database'

import {
  CHAT_CURRENT_USER_ID,
  getChatMembersMap,
  type ChatConversationRow,
  type ChatMessageRow
} from '../api.ts'
import type { ActionContext } from '../../../../framework/jsx.ts'
import type { ChatNavFilter, ChatQueryState } from '../href.ts'
import type { ChatConversation, ChatMember, ChatMessage } from '../types.ts'

function matchesChatNavFilter(
  conv: ChatConversation,
  filter: ChatNavFilter,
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
    return conv.messages.some(
      (m) =>
        m.mentionIds?.includes(CHAT_CURRENT_USER_ID) ||
        m.text.toLowerCase().includes('@nalvarez') ||
        m.text.toLowerCase().includes('@nina')
    )
  }
  if (filter === 'saved') {
    return conv.messages.some((m) => m.bookmarked)
  }
  return true
}

export async function getChatNavPaneData(query: ChatQueryState): Promise<{
  channels: ChatConversation[]
  dms: ChatConversation[]
  members: Record<string, ChatMember>
  me: ChatMember
  activeCount: number
  totalUnread: number
}> {
  const [[convRows, convErr], [msgRows, msgErr], members] = await Promise.all([
    sql<ChatConversationRow>`SELECT * FROM chat_conversations ORDER BY sort_order ASC`,
    sql<
      Pick<
        ChatMessageRow,
        'conv_id' | 'text' | 'mention_ids_json' | 'bookmarked' | 'sort_order'
      >
    >`
      SELECT conv_id, text, mention_ids_json, bookmarked, sort_order
      FROM chat_messages
      ORDER BY sort_order ASC
    `,
    getChatMembersMap()
  ])

  if (convErr) {
    throw convErr
  }
  if (msgErr) {
    throw msgErr
  }

  const msgsByConv = new Map<string, ChatMessage[]>()
  for (const row of msgRows) {
    const list = msgsByConv.get(row.conv_id) ?? []
    let mentionIds: string[] | undefined
    if (row.mention_ids_json) {
      try {
        mentionIds = JSON.parse(row.mention_ids_json) as string[]
      } catch {}
    }
    list.push({
      id: '',
      authorId: '',
      time: '',
      text: row.text,
      mentionIds,
      bookmarked: row.bookmarked === 1,
      reactions: {},
      replies: []
    })
    msgsByConv.set(row.conv_id, list)
  }

  const all: ChatConversation[] = convRows.map((row) => ({
    id: row.id,
    kind: row.kind,
    name: row.name,
    topic: row.topic,
    memberId: row.member_id ?? undefined,
    unread: row.unread,
    lastReadLabel: row.last_read_label ?? undefined,
    catchupSummary: row.catchup_summary ?? undefined,
    typingText: row.typing_text ?? undefined,
    muted: row.muted === 1,
    liveHuddleCount: row.live_huddle_count || undefined,
    dateLabel: row.date_label,
    messages: msgsByConv.get(row.id) ?? []
  }))

  const memberList = Object.values(members)
  const me = members[CHAT_CURRENT_USER_ID] ?? memberList[0]
  const activeCount = memberList.filter((m) => m.presence !== 'Away').length
  const totalUnread = all.reduce((sum, c) => sum + c.unread, 0)

  return {
    channels: all.filter(
      (c) => c.kind === 'channel' && matchesChatNavFilter(c, query.filter, query.q)
    ),
    dms: all.filter(
      (c) => c.kind === 'dm' && matchesChatNavFilter(c, query.filter, query.q)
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

export async function updatePresence({ data }: ActionContext): Promise<void> {
  const presence = typeof data.presence === 'string' ? data.presence : ''
  if (!['Active', 'Deep focus', 'In a huddle', 'Away'].includes(presence)) {
    return
  }
  await sql`
    UPDATE chat_members SET presence = ${presence} WHERE id = ${CHAT_CURRENT_USER_ID}
  `
}
