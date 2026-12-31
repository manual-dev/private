import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatClock } from '../../../lib/format.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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

export async function getChatContextPaneData(
  convId: string
): Promise<{
  messages: ContextMessage[]
  members: Record<string, ContextMember>
  dmByMember: Map<string, string>
}> {
  const chRec = new RecordId('chat_channel', idStr(convId))
  const db = await getOrm()

  const [msgRows, replyEdges, memberRows, dmRows] = await db.batch(
    db
      .select('chat_message')
      .where((m) => m.channel.eq(chRec))
      .orderBy('sort_order', 'ASC')
      .orderBy('created_at', 'ASC'),
    db.select('replied_to').return((e) => ({ in: e.in, out: e.out })),
    db.select('user').return((u) => ({
      id: u.id,
      name: u.name,
      role: u.role,
      avatar: u.avatar,
      presence: u.presence,
      illustrated: u.illustrated
    })),
    db
      .select('chat_channel')
      .where((c) => c.kind.eq('dm'))
      .return((c) => ({ id: c.id, member_id: c.member_id }))
  )

  const msgById = new Map(msgRows.map((m) => [idStr(m.id), m]))
  const repliesByMsg = new Map<string, ContextReply[]>()
  for (const edge of replyEdges) {
    const replyId = idStr(edge.in)
    const parentId = idStr(edge.out)
    const replyRow = msgById.get(replyId)
    if (!replyRow) continue
    const media = replyRow.media as ContextMedia[] | undefined
    const list = repliesByMsg.get(parentId) ?? []
    list.push({
      id: replyId,
      authorId: replyRow.author ? idStr(replyRow.author) : '',
      time: formatClock(replyRow.created_at) || 'Just now',
      text: replyRow.body ?? '',
      photo: Array.isArray(media) && media[0] ? media[0] : undefined
    })
    repliesByMsg.set(parentId, list)
  }

  const members: Record<string, ContextMember> = {}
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

  const messages: ContextMessage[] = msgRows.map((row) => {
    const id = idStr(row.id)
    const media = row.media as ContextMedia[] | undefined
    const code = row.code as ContextCodeBlock | null | undefined
    const file = row.file as ContextFile | null | undefined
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
      media: Array.isArray(media) && media.length > 0 ? media : undefined,
      code: code && code.filename && code.code ? code : undefined,
      file: file && file.name ? file : undefined,
      replies: repliesByMsg.get(id) ?? []
    }
  })

  return {
    messages,
    members,
    dmByMember: new Map(
      dmRows
        .filter((r) => Boolean(r.member_id))
        .map((r) => [idStr(r.member_id), idStr(r.id)])
    )
  }
}

export async function sendThreadReply({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId =
    typeof data.messageId === 'string' ? idStr(data.messageId.trim()) : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!messageId || !text) return

  const db = await getOrm()
  const parentRec = new RecordId('chat_message', messageId)
  const userRec = new RecordId('user', user.id)
  const [[parent], [last]] = await db.batch(
    db.select(parentRec).return((m) => ({ channel: m.channel })),
    db
      .select('chat_message')
      .orderBy('sort_order', 'DESC')
      .limit(1)
      .return((m) => ({ sort_order: m.sort_order }))
  )
  if (!parent?.channel) return

  const sortOrder = Number(last?.sort_order ?? 0) + 1
  const replyId = `r-${Date.now().toString(36)}`
  const replyRec = new RecordId('chat_message', replyId)
  await db.create('chat_message', replyId).set({
    channel: parent.channel,
    author: userRec,
    sort_order: sortOrder,
    body: text,
    kind: 'default',
    pinned: false,
    edited: false,
    media: [],
    mention_ids: [],
    created_at: new Date()
  })
  await db
    .relate('replied_to', replyRec, parentRec)
    .set({ created_at: new Date() })
}

export async function toggleDecisionStatus({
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
    .return((m) => ({ decision_status: m.decision_status }))
  const next = msg?.decision_status === 'Agreed' ? 'Open' : 'Agreed'
  await db.update(msgRec).set({ decision_status: next })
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
