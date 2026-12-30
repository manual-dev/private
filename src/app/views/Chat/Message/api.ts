import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface StreamMember {
  id: string
  name: string
  role: string
  avatar: string
  presence: string
  illustrated: boolean
}

export interface StreamMedia {
  url: string
  alt: string
  caption: string
}

export interface StreamMessage {
  id: string
  authorId: string
  time: string
  text: string
  kind?: 'default' | 'decision'
  decisionStatus?: 'Agreed' | 'Open'
  pinned: boolean
  bookmarked: boolean
  quote?: { authorId: string; snippet: string }
  media?: StreamMedia[]
  code?: { filename: string; lang: string; code: string }
  file?: { ext: string; name: string; meta: string; summary: string }
  poll?: {
    id: string
    question: string
    options: Array<{ label: string; votes: number }>
  }
  reactions: Record<string, number>
  replies: Array<{ id: string; authorId: string }>
  edited: boolean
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

export async function getMessageStreamData(convId: string): Promise<{
  activeConv: {
    id: string
    kind: 'channel' | 'dm'
    name: string
    topic: string
    dateLabel: string
  } | null
  messages: StreamMessage[]
  members: Record<string, StreamMember>
}> {
  const [
    [convRows, convErr],
    [msgRows, msgErr],
    [replyRows, replyErr],
    [reactRows, reactErr],
    [pollRows, pollErr],
    [optRows, optErr],
    [memberRows, memberErr]
  ] = await Promise.all([
    sql<{
      id: string
      kind: 'channel' | 'dm'
      name: string
      topic: string
      date_label: string
    }>`
      SELECT id, kind, name, topic, date_label FROM chat_conversations WHERE id = ${convId} LIMIT 1
    `,
    sql<{
      id: string
      author_id: string
      time_label: string
      text: string
      kind: 'default' | 'decision'
      decision_status: 'Agreed' | 'Open' | null
      pinned: number
      bookmarked: number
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
    }>`
      SELECT id, author_id, time_label, text, kind, decision_status, pinned, bookmarked,
             quote_author_id, quote_snippet, media_json, code_filename, code_lang, code_body,
             file_ext, file_name, file_meta, file_summary, edited
      FROM chat_messages WHERE conv_id = ${convId} ORDER BY sort_order ASC
    `,
    sql<{ id: string; message_id: string; author_id: string }>`
      SELECT r.id, r.message_id, r.author_id
      FROM chat_replies r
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
    sql<{
      poll_id: string
      idx: number
      label: string
      votes: number
    }>`
      SELECT o.poll_id, o.idx, o.label, o.votes
      FROM chat_poll_options o
      JOIN chat_polls p ON p.id = o.poll_id
      JOIN chat_messages m ON m.id = p.message_id
      WHERE m.conv_id = ${convId}
      ORDER BY o.idx ASC
    `,
    sql<{
      id: string
      name: string
      role: string
      avatar: string
      presence: string
      illustrated: number
    }>`SELECT id, name, role, avatar, presence, illustrated FROM users`
  ])

  if (convErr) {
    throw convErr
  }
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
  if (memberErr) {
    throw memberErr
  }

  const convRow = convRows[0]
  if (!convRow) {
    return { activeConv: null, messages: [], members: {} }
  }

  const repliesByMsg = new Map<
    string,
    Array<{ id: string; authorId: string }>
  >()
  for (const row of replyRows) {
    const list = repliesByMsg.get(row.message_id) ?? []
    list.push({ id: row.id, authorId: row.author_id })
    repliesByMsg.set(row.message_id, list)
  }

  const reactsByMsg = new Map<string, Record<string, number>>()
  for (const row of reactRows) {
    const rec = reactsByMsg.get(row.message_id) ?? {}
    rec[row.emoji] = row.count
    reactsByMsg.set(row.message_id, rec)
  }

  const optsByPoll = new Map<
    string,
    Array<{ label: string; votes: number }>
  >()
  for (const row of optRows) {
    const list = optsByPoll.get(row.poll_id) ?? []
    list.push({ label: row.label, votes: row.votes })
    optsByPoll.set(row.poll_id, list)
  }

  const pollByMsg = new Map<string, StreamMessage['poll']>()
  for (const row of pollRows) {
    pollByMsg.set(row.message_id, {
      id: row.id,
      question: row.question,
      options: optsByPoll.get(row.id) ?? []
    })
  }

  const members: Record<string, StreamMember> = {}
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

  const messages: StreamMessage[] = msgRows.map((row) => ({
    id: row.id,
    authorId: row.author_id,
    time: row.time_label,
    text: row.text,
    kind: row.kind === 'decision' ? 'decision' : undefined,
    decisionStatus: row.decision_status ?? undefined,
    pinned: row.pinned === 1,
    bookmarked: row.bookmarked === 1,
    quote:
      row.quote_author_id && row.quote_snippet
        ? {
            authorId: row.quote_author_id,
            snippet: row.quote_snippet
          }
        : undefined,
    media: parseJson<StreamMedia[]>(row.media_json),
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
    poll: pollByMsg.get(row.id),
    reactions: reactsByMsg.get(row.id) ?? {},
    replies: repliesByMsg.get(row.id) ?? [],
    edited: row.edited === 1
  }))

  return {
    activeConv: {
      id: convRow.id,
      kind: convRow.kind,
      name: convRow.name,
      topic: convRow.topic,
      dateLabel: convRow.date_label
    },
    messages,
    members
  }
}

export async function toggleReaction({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji : ''
  if (!messageId || !emoji) {
    return
  }

  await sql`
    UPDATE chat_reactions
    SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
        active = CASE WHEN active = 1 THEN 0 ELSE 1 END
    WHERE message_id = ${messageId} AND emoji = ${emoji}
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

export async function toggleSave({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await sql`
    UPDATE chat_messages
    SET bookmarked = CASE WHEN bookmarked = 1 THEN 0 ELSE 1 END
    WHERE id = ${messageId}
  `
}

export async function deleteMessage({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await sql`DELETE FROM chat_messages WHERE id = ${messageId}`
}

export async function votePoll({
  data
}: ActionContext): Promise<void> {
  const pollId = typeof data.pollId === 'string' ? data.pollId : ''
  const idx = Number(data.idx)
  if (!pollId || !Number.isInteger(idx)) {
    return
  }

  const [rows, err] = await sql<{ picked_option_idx: number | null }>`
    SELECT picked_option_idx FROM chat_polls WHERE id = ${pollId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  const prev = rows[0].picked_option_idx
  if (prev === idx) {
    await sql`UPDATE chat_poll_options SET votes = MAX(0, votes - 1) WHERE poll_id = ${pollId} AND idx = ${idx}`
    await sql`UPDATE chat_polls SET picked_option_idx = NULL WHERE id = ${pollId}`
    return
  }

  if (prev !== null && prev !== undefined) {
    await sql`UPDATE chat_poll_options SET votes = MAX(0, votes - 1) WHERE poll_id = ${pollId} AND idx = ${prev}`
  }
  await sql`UPDATE chat_poll_options SET votes = votes + 1 WHERE poll_id = ${pollId} AND idx = ${idx}`
  await sql`UPDATE chat_polls SET picked_option_idx = ${idx} WHERE id = ${pollId}`
}
