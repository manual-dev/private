import { getContext } from '#context'
import { sql } from '#database'

import type {
  ChatConversation,
  ChatMedia,
  ChatMember,
  ChatMessage,
  ChatPoll,
  ChatReply,
  DecisionStatus,
  MessageKind,
  PresenceState
} from './types.ts'

export const CHAT_CURRENT_USER_ID = 'nina'

export interface ChatMemberRow {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  presence: PresenceState
  illustrated: number
}

export interface ChatConversationRow {
  id: string
  kind: 'channel' | 'dm'
  name: string
  topic: string
  member_id: string | null
  unread: number
  last_read_label: string | null
  catchup_summary: string | null
  typing_text: string | null
  muted: number
  live_huddle_count: number
  date_label: string
  sort_order: number
}

export interface ChatMessageRow {
  id: string
  conv_id: string
  author_id: string
  time_label: string
  sort_order: number
  text: string
  kind: MessageKind
  decision_status: DecisionStatus | null
  pinned: number
  bookmarked: number
  mention_ids_json: string | null
  quote_author_id: string | null
  quote_snippet: string | null
  media_json: string | null
  code_filename: string | null
  code_lang: string | null
  code_body: string | null
  file_ext: string | null
  file_name: string | null
  file_meta: string | null
  file_summary: string | null
  edited: number
}

export interface ChatReplyRow {
  id: string
  message_id: string
  author_id: string
  time_label: string
  sort_order: number
  text: string
  photo_json: string | null
}

function parseJson<T>(raw: string | null): T | undefined {
  if (!raw) {
    return undefined
  }
  try {
    return JSON.parse(raw) as T
  } catch {
    return undefined
  }
}

export function mapChatMember(row: ChatMemberRow): ChatMember {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role,
    avatar: row.avatar,
    presence: row.presence,
    illustrated: row.illustrated === 1
  }
}

export function mapChatReply(row: ChatReplyRow): ChatReply {
  return {
    id: row.id,
    authorId: row.author_id,
    time: row.time_label,
    text: row.text,
    photo: parseJson<ChatMedia>(row.photo_json)
  }
}

export function mapChatMessage(
  row: ChatMessageRow,
  reactions: Record<string, number>,
  replies: ChatReply[],
  poll?: ChatPoll
): ChatMessage {
  return {
    id: row.id,
    authorId: row.author_id,
    time: row.time_label,
    text: row.text,
    kind: row.kind === 'decision' ? 'decision' : undefined,
    decisionStatus: row.decision_status ?? undefined,
    pinned: row.pinned === 1,
    bookmarked: row.bookmarked === 1,
    mentionIds: parseJson<string[]>(row.mention_ids_json),
    quote:
      row.quote_author_id && row.quote_snippet
        ? { authorId: row.quote_author_id, snippet: row.quote_snippet }
        : undefined,
    media: parseJson<ChatMedia[]>(row.media_json),
    code:
      row.code_filename && row.code_body
        ? {
            filename: row.code_filename,
            lang: row.code_lang ?? 'text',
            code: row.code_body
          }
        : undefined,
    file:
      row.file_ext && row.file_name && row.file_meta && row.file_summary
        ? {
            ext: row.file_ext,
            name: row.file_name,
            meta: row.file_meta,
            summary: row.file_summary
          }
        : undefined,
    poll,
    reactions,
    replies,
    edited: row.edited === 1
  }
}

export async function getChatMembersMap(): Promise<Record<string, ChatMember>> {
  const [rows, err] = await sql<ChatMemberRow>`SELECT * FROM chat_members`
  if (err) {
    throw err
  }
  const out: Record<string, ChatMember> = {}
  for (const row of rows) {
    out[row.id] = mapChatMember(row)
  }
  return out
}

export async function getChatDefaultConvId(): Promise<string> {
  const [rows, err] = await sql<{ id: string }>`
    SELECT id FROM chat_conversations ORDER BY sort_order ASC LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows[0]?.id ?? 'design-systems'
}

export async function resolveChatConvId(): Promise<string> {
  const paramId = getContext().params?.id
  if (paramId) {
    return paramId
  }
  return getChatDefaultConvId()
}

export async function chatConvExists(id: string): Promise<boolean> {
  const [rows, err] = await sql<{ id: string }>`
    SELECT id FROM chat_conversations WHERE id = ${id} LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows.length > 0
}

export async function getChatConvMeta(
  id: string
): Promise<Omit<ChatConversation, 'messages'> | null> {
  const [rows, err] = await sql<ChatConversationRow>`
    SELECT * FROM chat_conversations WHERE id = ${id} LIMIT 1
  `
  if (err) {
    throw err
  }
  const row = rows[0]
  if (!row) {
    return null
  }
  return {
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
    dateLabel: row.date_label
  }
}

export async function getChatConvMessages(convId: string): Promise<ChatMessage[]> {
  const [
    [msgRows, msgErr],
    [replyRows, replyErr],
    [reactRows, reactErr],
    [pollRows, pollErr],
    [optRows, optErr]
  ] = await Promise.all([
    sql<ChatMessageRow>`
      SELECT * FROM chat_messages WHERE conv_id = ${convId} ORDER BY sort_order ASC
    `,
    sql<ChatReplyRow>`
      SELECT r.* FROM chat_replies r
      JOIN chat_messages m ON m.id = r.message_id
      WHERE m.conv_id = ${convId}
      ORDER BY r.sort_order ASC
    `,
    sql<{ message_id: string; emoji: string; count: number }>`
      SELECT rc.message_id, rc.emoji, rc.count
      FROM chat_reactions rc
      JOIN chat_messages m ON m.id = rc.message_id
      WHERE m.conv_id = ${convId}
    `,
    sql<{ id: string; message_id: string; question: string }>`
      SELECT p.id, p.message_id, p.question
      FROM chat_polls p
      JOIN chat_messages m ON m.id = p.message_id
      WHERE m.conv_id = ${convId}
    `,
    sql<{ poll_id: string; idx: number; label: string; votes: number }>`
      SELECT o.poll_id, o.idx, o.label, o.votes
      FROM chat_poll_options o
      JOIN chat_polls p ON p.id = o.poll_id
      JOIN chat_messages m ON m.id = p.message_id
      WHERE m.conv_id = ${convId}
      ORDER BY o.idx ASC
    `
  ])

  if (msgErr) {
    throw msgErr
  }
  if (replyErr) {
    throw replyErr
  }
  if (reactErr) {
    throw reactErr
  }
  if (pollErr) {
    throw pollErr
  }
  if (optErr) {
    throw optErr
  }

  const repliesByMsg = new Map<string, ChatReply[]>()
  for (const row of replyRows) {
    const list = repliesByMsg.get(row.message_id) ?? []
    list.push(mapChatReply(row))
    repliesByMsg.set(row.message_id, list)
  }

  const reactsByMsg = new Map<string, Record<string, number>>()
  for (const row of reactRows) {
    const rec = reactsByMsg.get(row.message_id) ?? {}
    rec[row.emoji] = row.count
    reactsByMsg.set(row.message_id, rec)
  }

  const optsByPoll = new Map<string, { label: string; votes: number }[]>()
  for (const row of optRows) {
    const list = optsByPoll.get(row.poll_id) ?? []
    list.push({ label: row.label, votes: row.votes })
    optsByPoll.set(row.poll_id, list)
  }

  const pollByMsg = new Map<string, ChatPoll>()
  for (const row of pollRows) {
    pollByMsg.set(row.message_id, {
      id: row.id,
      question: row.question,
      options: optsByPoll.get(row.id) ?? []
    })
  }

  return msgRows.map((row) =>
    mapChatMessage(
      row,
      reactsByMsg.get(row.id) ?? {},
      repliesByMsg.get(row.id) ?? [],
      pollByMsg.get(row.id)
    )
  )
}
