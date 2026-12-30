import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

export interface ContextMember {
  id: string
  name: string
  role: string
  avatar: string
  presence: string
  illustrated: boolean
}

export interface ContextMedia {
  url: string
  alt: string
  caption: string
}

export interface ContextFile {
  ext: string
  name: string
  meta: string
  summary: string
}

export interface ContextCodeBlock {
  filename: string
  lang: string
  code: string
}

export interface ContextReply {
  id: string
  authorId: string
  time: string
  text: string
  photo?: ContextMedia
}

export interface ContextMessage {
  id: string
  authorId: string
  time: string
  text: string
  kind?: 'default' | 'decision'
  decisionStatus?: 'Agreed' | 'Open'
  pinned: boolean
  media?: ContextMedia[]
  code?: ContextCodeBlock
  file?: ContextFile
  replies: ContextReply[]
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

export async function getChatContextPaneData(
  convId: string
): Promise<{
  messages: ContextMessage[]
  members: Record<string, ContextMember>
  dmByMember: Map<string, string>
}> {
  const [
    [msgRows, msgErr],
    [replyRows, replyErr],
    [memberRows, memberErr],
    [dmRows, dmErr]
  ] = await Promise.all([
    sql<{
      id: string
      author_id: string
      time_label: string
      text: string
      kind: 'default' | 'decision'
      decision_status: 'Agreed' | 'Open' | null
      pinned: number
      media_json: string | null
      code_filename: string | null
      code_lang: string | null
      code_body: string | null
      file_ext: string | null
      file_name: string | null
      file_meta: string | null
      file_summary: string | null
    }>`
      SELECT id, author_id, time_label, text, kind, decision_status, pinned,
             media_json, code_filename, code_lang, code_body,
             file_ext, file_name, file_meta, file_summary
      FROM chat_messages WHERE conv_id = ${convId} ORDER BY sort_order ASC
    `,
    sql<{
      id: string
      message_id: string
      author_id: string
      time_label: string
      text: string
      photo_json: string | null
    }>`
      SELECT r.id, r.message_id, r.author_id, r.time_label, r.text, r.photo_json
      FROM chat_replies r
      JOIN chat_messages m ON m.id = r.message_id
      WHERE m.conv_id = ${convId}
      ORDER BY r.sort_order ASC
    `,
    sql<{
      id: string
      name: string
      role: string
      avatar: string
      presence: string
      illustrated: number
    }>`SELECT id, name, role, avatar, presence, illustrated FROM users`,
    sql<{ id: string; member_id: string }>`
      SELECT id, member_id FROM chat_conversations WHERE kind = 'dm' AND member_id IS NOT NULL
    `
  ])

  if (msgErr) {
    throw msgErr
  }
  if (replyErr) {
    throw replyErr
  }
  if (memberErr) {
    throw memberErr
  }
  if (dmErr) {
    throw dmErr
  }

  const repliesByMsg = new Map<string, ContextReply[]>()
  for (const row of replyRows) {
    const list = repliesByMsg.get(row.message_id) ?? []
    list.push({
      id: row.id,
      authorId: row.author_id,
      time: row.time_label,
      text: row.text,
      photo: parseJson<ContextMedia>(row.photo_json)
    })
    repliesByMsg.set(row.message_id, list)
  }

  const members: Record<string, ContextMember> = {}
  for (const row of memberRows) {
    members[row.id] = {
      id: row.id,
      name: row.name,
      role: row.role,
      avatar: row.avatar,
      presence: row.presence,
      illustrated: row.illustrated === 1
    }
  }

  const messages: ContextMessage[] = msgRows.map((row) => ({
    id: row.id,
    authorId: row.author_id,
    time: row.time_label,
    text: row.text,
    kind: row.kind === 'decision' ? 'decision' : undefined,
    decisionStatus: row.decision_status ?? undefined,
    pinned: row.pinned === 1,
    media: parseJson<ContextMedia[]>(row.media_json),
    code:
      row.code_filename && row.code_body
        ? {
            filename: row.code_filename,
            lang: row.code_lang ?? 'text',
            code: row.code_body
          }
        : undefined,
    file:
      row.file_ext &&
      row.file_name &&
      row.file_meta &&
      row.file_summary
        ? {
            ext: row.file_ext,
            name: row.file_name,
            meta: row.file_meta,
            summary: row.file_summary
          }
        : undefined,
    replies: repliesByMsg.get(row.id) ?? []
  }))

  return {
    messages,
    members,
    dmByMember: new Map(dmRows.map((r) => [r.member_id, r.id]))
  }
}

export async function sendThreadReply({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!messageId || !text) {
    return
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_replies WHERE message_id = ${messageId}
  `
  const id = `r-${Date.now().toString(36)}`
  await sql`
    INSERT INTO chat_replies (id, message_id, author_id, time_label, sort_order, text)
    VALUES (${id}, ${messageId}, ${CHAT_CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.max_order ?? 0) + 1}, ${text})
  `
}

export async function toggleDecisionStatus({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await sql`
    UPDATE chat_messages
    SET decision_status = CASE WHEN decision_status = 'Agreed' THEN 'Open' ELSE 'Agreed' END
    WHERE id = ${messageId}
  `
}

export async function togglePin({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await sql`
    UPDATE chat_messages
    SET pinned = CASE WHEN pinned = 1 THEN 0 ELSE 1 END
    WHERE id = ${messageId}
  `
}
