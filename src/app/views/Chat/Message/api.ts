import { asRoot, rawId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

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

function parseJson<T>(raw: string | null | undefined): T | undefined {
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
    [convRow, convErr],
    [msgRows, msgErr],
    [replyEdges, replyErr],
    [reactEdges, reactErr],
    [pollRows, pollErr],
    [memberRows, memberErr]
  ] = await Promise.all([
    surqlOne<{
      id: string
      kind?: string
      name: string
      topic?: string
      date_label?: string
    }>`
      SELECT id, kind, name, topic, date_label
      FROM type::record('chat_channel', ${convId})
    `,
    surql<{
      id: string
      author?: string
      time_label?: string
      text?: string
      body?: string
      kind?: string
      decision_status?: 'Agreed' | 'Open' | null
      pinned?: boolean
      bookmarked?: boolean
      quote_author_id?: string | null
      quote_snippet?: string | null
      media_json?: string | null
      code_filename?: string | null
      code_lang?: string | null
      code_body?: string | null
      file_ext?: string | null
      file_name?: string | null
      file_meta?: string | null
      file_summary?: string | null
      edited?: boolean
    }>`
      SELECT id, author, time_label, text, body, kind, decision_status, pinned, bookmarked,
             quote_author_id, quote_snippet, media_json, code_filename, code_lang, code_body,
             file_ext, file_name, file_meta, file_summary, edited
      FROM chat_message
      WHERE channel = type::record('chat_channel', ${convId})
      ORDER BY sort_order ASC, created_at ASC
    `,
    surql<{ in: string; out: string }>`SELECT in, out FROM replied_to`,
    surql<{ out: string; emoji?: string }>`SELECT out, emoji FROM reacted`,
    surql<{
      id: string
      message?: string
      question?: string
      options?: Array<{ label: string; votes: number }>
    }>`SELECT id, message, question, options FROM chat_poll`,
    surql<{
      id: string
      name: string
      role?: string
      avatar?: string
      presence?: string
      illustrated?: boolean
    }>`SELECT id, name, role, avatar, presence, illustrated FROM user`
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
  if (memberErr) {
    throw memberErr
  }

  if (!convRow) {
    return { activeConv: null, messages: [], members: {} }
  }

  const msgById = new Map(msgRows.map((m) => [rawId(m.id), m]))
  const repliesByMsg = new Map<
    string,
    Array<{ id: string; authorId: string }>
  >()
  for (const edge of replyEdges) {
    const replyId = rawId(edge.in)
    const parentId = rawId(edge.out)
    const replyRow = msgById.get(replyId)
    if (!replyRow) {
      continue
    }
    const list = repliesByMsg.get(parentId) ?? []
    list.push({ id: replyId, authorId: rawId(replyRow.author) })
    repliesByMsg.set(parentId, list)
  }

  const reactsByMsg = new Map<string, Record<string, number>>()
  for (const edge of reactEdges) {
    const msgId = rawId(edge.out)
    const emoji = edge.emoji
    if (!msgId || !emoji) {
      continue
    }
    const rec = reactsByMsg.get(msgId) ?? {}
    rec[emoji] = (rec[emoji] ?? 0) + 1
    reactsByMsg.set(msgId, rec)
  }

  const pollByMsg = new Map<string, StreamMessage['poll']>()
  for (const row of pollRows) {
    const msgId = rawId(row.message)
    if (!msgId) {
      continue
    }
    pollByMsg.set(msgId, {
      id: rawId(row.id),
      question: row.question ?? '',
      options: Array.isArray(row.options) ? row.options : []
    })
  }

  const members: Record<string, StreamMember> = {}
  for (const row of memberRows) {
    const id = rawId(row.id)
    members[id] = {
      id,
      name: row.name,
      role: row.role ?? 'Member',
      avatar: row.avatar ?? '',
      presence: row.presence ?? 'Active',
      illustrated: Boolean(row.illustrated)
    }
  }

  const messages: StreamMessage[] = msgRows.map((row) => {
    const id = rawId(row.id)
    return {
      id,
      authorId: rawId(row.author),
      time: row.time_label ?? 'Just now',
      text: row.text ?? row.body ?? '',
      kind: row.kind === 'decision' ? 'decision' : undefined,
      decisionStatus: row.decision_status ?? undefined,
      pinned: Boolean(row.pinned),
      bookmarked: Boolean(row.bookmarked),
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
      poll: pollByMsg.get(id),
      reactions: reactsByMsg.get(id) ?? {},
      replies: repliesByMsg.get(id) ?? [],
      edited: Boolean(row.edited)
    }
  })

  return {
    activeConv: {
      id: rawId(convRow.id),
      kind: convRow.kind === 'dm' ? 'dm' : 'channel',
      name: convRow.name,
      topic: convRow.topic ?? '',
      dateLabel: convRow.date_label ?? 'Today'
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

  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: string }>`
      SELECT id FROM reacted
      WHERE in = type::record('user', ${CHAT_CURRENT_USER_ID})
        AND out = type::record('chat_message', ${messageId})
        AND emoji = ${emoji}
      LIMIT 1
    `
    if (existing) {
      await surql`
        DELETE reacted
        WHERE in = type::record('user', ${CHAT_CURRENT_USER_ID})
          AND out = type::record('chat_message', ${messageId})
          AND emoji = ${emoji}
      `
      return
    }
    await surql`
      RELATE type::record('user', ${CHAT_CURRENT_USER_ID})->reacted->type::record('chat_message', ${messageId})
      SET emoji = ${emoji}, created_at = time::unix(time::now())
    `
  })
}

export async function togglePin({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await asRoot(async () => {
    const [row] = await surqlOne<{ pinned?: boolean }>`
      SELECT pinned FROM type::record('chat_message', ${messageId})
    `
    await surql`
      UPDATE type::record('chat_message', ${messageId})
      SET pinned = ${!row?.pinned}
    `
  })
}

export async function toggleSave({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await asRoot(async () => {
    const [row] = await surqlOne<{ bookmarked?: boolean }>`
      SELECT bookmarked FROM type::record('chat_message', ${messageId})
    `
    await surql`
      UPDATE type::record('chat_message', ${messageId})
      SET bookmarked = ${!row?.bookmarked}
    `
  })
}

export async function deleteMessage({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await asRoot(
    () => surql`DELETE type::record('chat_message', ${messageId})`
  )
}

export async function votePoll({
  data
}: ActionContext): Promise<void> {
  const pollId = typeof data.pollId === 'string' ? data.pollId : ''
  const idx = Number(data.idx)
  if (!pollId || !Number.isInteger(idx)) {
    return
  }

  await asRoot(async () => {
    const [row] = await surqlOne<{
      options?: Array<{ label: string; votes: number }>
      picked_option_idx?: number | null
    }>`
      SELECT options, picked_option_idx FROM type::record('chat_poll', ${pollId})
    `
    if (!row || !Array.isArray(row.options)) {
      return
    }
    const options = row.options.map((o) => ({ ...o }))
    const prev = row.picked_option_idx
    if (prev === idx) {
      if (options[idx]) {
        options[idx].votes = Math.max(0, options[idx].votes - 1)
      }
      await surql`
        UPDATE type::record('chat_poll', ${pollId})
        SET options = ${options}, picked_option_idx = NONE
      `
      return
    }
    if (prev !== null && prev !== undefined && options[prev]) {
      options[prev].votes = Math.max(0, options[prev].votes - 1)
    }
    if (options[idx]) {
      options[idx].votes = (options[idx].votes ?? 0) + 1
    }
    await surql`
      UPDATE type::record('chat_poll', ${pollId})
      SET options = ${options}, picked_option_idx = ${idx}
    `
  })
}
