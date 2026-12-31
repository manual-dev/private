import {
  RecordId,
  and,
  getOrm,
  getUserEdgeTargetIds,
  idStr,
  toggleUserEdge
} from '#db'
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
  const db = await getOrm()

  const [
    [convRow],
    msgRows,
    replyEdges,
    reactEdges,
    pollRows,
    memberRows
  ] = await db.batch(
    db.select(chRec).return((c) => ({
      id: c.id,
      kind: c.kind,
      name: c.name,
      topic: c.topic,
      date_label: c.date_label
    })),
    db
      .select('chat_message')
      .where((m) => m.channel.eq(chRec))
      .orderBy('sort_order', 'ASC')
      .orderBy('created_at', 'ASC'),
    db.select('replied_to').return((e) => ({ in: e.in, out: e.out })),
    db.select('reacted').return((e) => ({ out: e.out, emoji: e.emoji })),
    db.select('chat_poll'),
    db.select('user').return((u) => ({
      id: u.id,
      name: u.name,
      role: u.role,
      avatar: u.avatar,
      presence: u.presence,
      illustrated: u.illustrated
    }))
  )
  if (!convRow) {
    return { activeConv: null, messages: [], members: {} }
  }

  const savedSet = user
    ? await getUserEdgeTargetIds('bookmarked', user.id, 'chat_message')
    : new Set<string>()
  const msgById = new Map(msgRows.map((m) => [idStr(m.id), m]))
  const repliesByMsg = new Map<
    string,
    Array<{ id: string; authorId: string }>
  >()
  for (const edge of replyEdges) {
    const replyId = idStr(edge.in)
    const parentId = idStr(edge.out)
    const replyRow = msgById.get(replyId)
    if (!replyRow || !msgById.has(parentId)) continue
    const list = repliesByMsg.get(parentId) ?? []
    list.push({
      id: replyId,
      authorId: replyRow.author ? idStr(replyRow.author) : ''
    })
    repliesByMsg.set(parentId, list)
  }

  const reactsByMsg = new Map<string, Record<string, number>>()
  for (const edge of reactEdges) {
    const msgId = idStr(edge.out)
    const emoji = edge.emoji
    if (!msgId || !emoji || !msgById.has(msgId)) continue
    const rec = reactsByMsg.get(msgId) ?? {}
    rec[emoji] = (rec[emoji] ?? 0) + 1
    reactsByMsg.set(msgId, rec)
  }

  const pollByMsg = new Map<string, StreamMessage['poll']>()
  for (const row of pollRows) {
    const msgId = idStr(row.message)
    if (!msgId || !msgById.has(msgId)) continue
    pollByMsg.set(msgId, {
      id: idStr(row.id),
      question: row.question ?? '',
      options: Array.isArray(row.options)
        ? (row.options as Array<{ label: string; votes: number }>)
        : []
    })
  }

  const members: Record<string, StreamMember> = {}
  for (const row of memberRows) {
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

  const messages: StreamMessage[] = msgRows.map((row) => {
    const id = idStr(row.id)
    const quote = row.quote as StreamMessage['quote'] | null | undefined
    const media = row.media as StreamMedia[] | undefined
    const code = row.code as StreamMessage['code'] | null | undefined
    const file = row.file as StreamMessage['file'] | null | undefined
    return {
      id,
      authorId: row.author ? idStr(row.author) : '',
      time: formatClock(row.created_at) || 'Just now',
      text: row.body ?? '',
      kind: row.kind === 'decision' ? 'decision' : undefined,
      decisionStatus:
        (row.decision_status as 'Agreed' | 'Open' | null | undefined) ??
        undefined,
      pinned: Boolean(row.pinned),
      bookmarked: Boolean(user && savedSet.has(id)),
      quote: quote && quote.authorId && quote.snippet ? quote : undefined,
      media: Array.isArray(media) && media.length > 0 ? media : undefined,
      code: code && code.filename && code.code ? code : undefined,
      file: file && file.name ? file : undefined,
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

  const db = await getOrm()
  const userRec = new RecordId('user', user.id)
  const msgRec = new RecordId('chat_message', messageId)

  const existing = await db
    .select('reacted')
    .where((r) =>
      and(r.in.eq(userRec), r.out.eq(msgRec as never), r.emoji.eq(emoji))
    )
    .limit(1)
    .return((r) => ({ id: r.id }))
  if (existing.length > 0) {
    await db
      .delete('reacted')
      .where((r) =>
        and(r.in.eq(userRec), r.out.eq(msgRec as never), r.emoji.eq(emoji))
      )
    return
  }
  await db
    .relate('reacted', userRec, msgRec)
    .set({ emoji, created_at: new Date() })
}

export async function togglePin({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId) : ''
  if (!messageId) return

  const db = await getOrm()
  const msgRec = new RecordId('chat_message', messageId)
  const [msg] = await db
    .select(msgRec)
    .return((m) => ({ pinned: m.pinned }))
  await db.update(msgRec).set({ pinned: !msg?.pinned })
}

export async function toggleSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId) : ''
  if (!messageId) return

  await toggleUserEdge(
    'bookmarked',
    user.id,
    new RecordId('chat_message', messageId)
  )
}

export async function deleteMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId) : ''
  if (!messageId) return

  const db = await getOrm()
  await db.delete(new RecordId('chat_message', messageId))
}

export async function votePoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pollId = typeof data.pollId === 'string' ? idStr(data.pollId) : ''
  const idx = Number(data.idx)
  if (!pollId || !Number.isInteger(idx) || idx < 0) return

  const db = await getOrm()
  const pollRec = new RecordId('chat_poll', pollId)
  const userRec = new RecordId('user', user.id)
  const [[poll], [existingVote]] = await db.batch(
    db.select(pollRec).return((p) => ({ options: p.options })),
    db
      .select('voted')
      .where((v) =>
        and(v.in.eq(userRec), v.out.eq(pollRec as never))
      )
      .limit(1)
      .return((v) => ({ id: v.id, option_id: v.option_id }))
  )

  const rawOptions = poll?.options as
    | Array<{ label: string; votes: number }>
    | undefined
  if (!Array.isArray(rawOptions) || !rawOptions[idx]) return

  const options = rawOptions.map((o) => ({ ...o }))
  const prevRaw = existingVote?.option_id
  const prev = prevRaw != null ? Number(prevRaw) : null

  if (prev === idx) {
    options[idx].votes = Math.max(0, options[idx].votes - 1)
    await db
      .delete('voted')
      .where((v) => and(v.in.eq(userRec), v.out.eq(pollRec as never)))
    await db.update(pollRec).set({ options })
    return
  }

  if (prev !== null && Number.isInteger(prev) && options[prev]) {
    options[prev].votes = Math.max(0, options[prev].votes - 1)
  }
  options[idx].votes = (options[idx].votes ?? 0) + 1

  if (existingVote) {
    await db
      .update('voted')
      .where((v) => and(v.in.eq(userRec), v.out.eq(pollRec as never)))
      .set({ option_id: String(idx) })
  } else {
    await db
      .relate('voted', userRec, pollRec)
      .set({ option_id: String(idx), created_at: new Date() })
  }
  await db.update(pollRec).set({ options })
}
