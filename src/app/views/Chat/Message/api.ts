import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatClock } from '../../../lib/format.ts'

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
  const user = await getCurrentUser()
  const chRec = new RecordId('chat_channel', idStr(convId))
  const uRec = user
    ? new RecordId('user', user.id)
    : new RecordId('user', '__guest__')
  const db = await getSession()

  const [
    convRows,
    msgRows,
    replyEdges,
    reactEdges,
    pollRows,
    memberRows,
    savedRows
  ] = await db
    .query<
      [
        Array<{
          id: RecordId
          kind?: string
          name: string
          topic?: string
          date_label?: string
        }>,
        Array<{
          id: RecordId
          author?: RecordId
          created_at?: string
          body?: string
          kind?: string
          decision_status?: 'Agreed' | 'Open' | null
          pinned?: boolean
          quote?: { authorId: string; snippet: string } | null
          media?: StreamMedia[]
          code?: { filename: string; lang: string; code: string } | null
          file?: { ext: string; name: string; meta: string; summary: string } | null
          edited?: boolean
        }>,
        Array<{ in: RecordId; out: RecordId }>,
        Array<{ out: RecordId; emoji?: string }>,
        Array<{
          id: RecordId
          message?: RecordId
          question?: string
          options?: Array<{ label: string; votes: number }>
        }>,
        Array<{
          id: RecordId
          name: string
          role?: string
          avatar?: string
          presence?: string
          illustrated?: boolean
        }>,
        Array<{ out: RecordId }>
      ]
    >(surql`
      SELECT id, kind, name, topic, date_label FROM ${chRec} LIMIT 1;

      SELECT id, author, created_at, body, kind, decision_status, pinned,
             quote, media, code, file, edited
      FROM chat_message
      WHERE channel = ${chRec}
      ORDER BY sort_order ASC, created_at ASC;

      SELECT in, out FROM replied_to WHERE out.channel = ${chRec};

      SELECT out, emoji FROM reacted WHERE out.channel = ${chRec};

      SELECT id, message, question, options FROM chat_poll WHERE message.channel = ${chRec};

      SELECT id, name, role, avatar, presence, illustrated FROM user;

      SELECT out FROM bookmarked
      WHERE in = ${uRec} AND record::tb(out) = 'chat_message';
    `)
    .collect()

  const convRow = convRows?.[0]
  if (!convRow) {
    return { activeConv: null, messages: [], members: {} }
  }

  const savedSet = new Set((savedRows ?? []).map((r) => idStr(r.out)))
  const msgById = new Map((msgRows ?? []).map((m) => [idStr(m.id), m]))
  const repliesByMsg = new Map<
    string,
    Array<{ id: string; authorId: string }>
  >()
  for (const edge of replyEdges ?? []) {
    const replyId = idStr(edge.in)
    const parentId = idStr(edge.out)
    const replyRow = msgById.get(replyId)
    if (!replyRow) continue
    const list = repliesByMsg.get(parentId) ?? []
    list.push({
      id: replyId,
      authorId: replyRow.author ? idStr(replyRow.author) : ''
    })
    repliesByMsg.set(parentId, list)
  }

  const reactsByMsg = new Map<string, Record<string, number>>()
  for (const edge of reactEdges ?? []) {
    const msgId = idStr(edge.out)
    const emoji = edge.emoji
    if (!msgId || !emoji) continue
    const rec = reactsByMsg.get(msgId) ?? {}
    rec[emoji] = (rec[emoji] ?? 0) + 1
    reactsByMsg.set(msgId, rec)
  }

  const pollByMsg = new Map<string, StreamMessage['poll']>()
  for (const row of pollRows ?? []) {
    const msgId = row.message ? idStr(row.message) : ''
    if (!msgId) continue
    pollByMsg.set(msgId, {
      id: idStr(row.id),
      question: row.question ?? '',
      options: Array.isArray(row.options) ? row.options : []
    })
  }

  const members: Record<string, StreamMember> = {}
  for (const row of memberRows ?? []) {
    const id = idStr(row.id)
    members[id] = {
      id,
      name: row.name,
      role: row.role ?? 'Member',
      avatar: row.avatar ?? '',
      presence: row.presence ?? 'Active',
      illustrated: Boolean(row.illustrated)
    }
  }

  const messages: StreamMessage[] = (msgRows ?? []).map((row) => {
    const id = idStr(row.id)
    return {
      id,
      authorId: row.author ? idStr(row.author) : '',
      time: formatClock(row.created_at) || 'Just now',
      text: row.body ?? '',
      kind: row.kind === 'decision' ? 'decision' : undefined,
      decisionStatus: row.decision_status ?? undefined,
      pinned: Boolean(row.pinned),
      bookmarked: Boolean(user && savedSet.has(id)),
      quote:
        row.quote && row.quote.authorId && row.quote.snippet
          ? row.quote
          : undefined,
      media:
        Array.isArray(row.media) && row.media.length > 0
          ? row.media
          : undefined,
      code:
        row.code && row.code.filename && row.code.code
          ? row.code
          : undefined,
      file: row.file && row.file.name ? row.file : undefined,
      poll: pollByMsg.get(id),
      reactions: reactsByMsg.get(id) ?? {},
      replies: repliesByMsg.get(id) ?? [],
      edited: Boolean(row.edited)
    }
  })

  return {
    activeConv: {
      id: idStr(convRow.id),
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
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId) : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!messageId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const msgRec = new RecordId('chat_message', messageId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${userRec} AND out = ${msgRec} AND emoji = ${emoji}
      LIMIT 1
    `)
    .collect()
  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted
        WHERE in = ${userRec} AND out = ${msgRec} AND emoji = ${emoji}
      `)
      .collect()
    return
  }
  await db
    .query(surql`
      RELATE ${userRec}->reacted->${msgRec} SET emoji = ${emoji}
    `)
    .collect()
}

export async function togglePin({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId) : ''
  if (!messageId) return

  const db = await getSession()
  const msgRec = new RecordId('chat_message', messageId)
  const [rows] = await db
    .query<[Array<{ pinned?: boolean }>]>(surql`
      SELECT pinned FROM ${msgRec} LIMIT 1
    `)
    .collect()
  await db
    .query(surql`UPDATE ${msgRec} SET pinned = ${!rows?.[0]?.pinned}`)
    .collect()
}

export async function toggleSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId) : ''
  if (!messageId) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const msgRec = new RecordId('chat_message', messageId)
  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${userRec} AND out = ${msgRec} LIMIT 1
    `)
    .collect()
  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${userRec} AND out = ${msgRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${userRec}->bookmarked->${msgRec}`)
      .collect()
  }
}

export async function deleteMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId) : ''
  if (!messageId) return

  const db = await getSession()
  await db
    .query(surql`DELETE ${new RecordId('chat_message', messageId)}`)
    .collect()
}

export async function votePoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pollId = typeof data.pollId === 'string' ? idStr(data.pollId) : ''
  const idx = Number(data.idx)
  if (!pollId || !Number.isInteger(idx) || idx < 0) return

  const db = await getSession()
  const pollRec = new RecordId('chat_poll', pollId)
  const userRec = new RecordId('user', user.id)
  const [pollRows, voteRows] = await db
    .query<
      [
        Array<{ options?: Array<{ label: string; votes: number }> }>,
        Array<{ id: RecordId; option_id?: string }>
      ]
    >(surql`
      SELECT options FROM ${pollRec} LIMIT 1;
      SELECT id, option_id FROM voted WHERE in = ${userRec} AND out = ${pollRec} LIMIT 1;
    `)
    .collect()

  const row = pollRows?.[0]
  if (!row || !Array.isArray(row.options) || !row.options[idx]) return

  const options = row.options.map((o) => ({ ...o }))
  const prevRaw = voteRows?.[0]?.option_id
  const prev = prevRaw !== undefined ? Number(prevRaw) : null

  if (prev === idx) {
    options[idx].votes = Math.max(0, options[idx].votes - 1)
    await db
      .query(surql`
        DELETE voted WHERE in = ${userRec} AND out = ${pollRec};
        UPDATE ${pollRec} SET options = ${options};
      `)
      .collect()
    return
  }

  if (prev !== null && Number.isInteger(prev) && options[prev]) {
    options[prev].votes = Math.max(0, options[prev].votes - 1)
  }
  options[idx].votes = (options[idx].votes ?? 0) + 1

  if (voteRows?.[0]) {
    await db
      .query(surql`
        UPDATE voted SET option_id = ${String(idx)} WHERE in = ${userRec} AND out = ${pollRec};
        UPDATE ${pollRec} SET options = ${options};
      `)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${userRec}->voted->${pollRec} SET option_id = ${String(idx)};
        UPDATE ${pollRec} SET options = ${options};
      `)
      .collect()
  }
}
