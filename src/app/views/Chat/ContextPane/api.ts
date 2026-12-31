import { RecordId, db, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatClock } from '../../../lib/format.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type {
  ChatCodeBlock,
  ChatFile,
  ChatMedia,
  ChatMessageRecord,
  UserRecord
} from '#db'

export type ChatMember = Pick<
  UserRecord,
  'name' | 'role' | 'avatar' | 'presence' | 'illustrated'
> & { id: string }

export interface ContextReply {
  id: string
  authorId: string
  time: string
  text: string
  photo?: ChatMedia
}

export interface ContextMessage {
  id: string
  authorId: string
  time: string
  text: string
  kind?: ChatMessageRecord['kind']
  decisionStatus?: NonNullable<ChatMessageRecord['decision_status']>
  pinned: boolean
  media?: ChatMedia[]
  code?: ChatCodeBlock
  file?: ChatFile
  replies: ContextReply[]
}

export async function getChatContextPaneData(
  convId: string
): Promise<{
  messages: ContextMessage[]
  members: Record<string, ChatMember>
  dmByMember: Map<string, string>
}> {
  const chRec = new RecordId('chat_channel', idStr(convId))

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
    const list = repliesByMsg.get(parentId) ?? []
    list.push({
      id: replyId,
      authorId: replyRow.author ? idStr(replyRow.author) : '',
      time: formatClock(replyRow.created_at) || 'Just now',
      text: replyRow.body ?? '',
      photo:
        Array.isArray(replyRow.media) && replyRow.media[0]
          ? replyRow.media[0]
          : undefined
    })
    repliesByMsg.set(parentId, list)
  }

  const members: Record<string, ChatMember> = {}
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
    return {
      id,
      authorId: row.author ? idStr(row.author) : '',
      time: formatClock(row.created_at) || 'Just now',
      text: row.body ?? '',
      kind: row.kind === 'decision' ? 'decision' : undefined,
      decisionStatus: row.decision_status ?? undefined,
      pinned: Boolean(row.pinned),
      media:
        Array.isArray(row.media) && row.media.length > 0
          ? row.media
          : undefined,
      code:
        row.code && row.code.filename && row.code.code
          ? row.code
          : undefined,
      file: row.file && row.file.name ? row.file : undefined,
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

  const msgRec = new RecordId('chat_message', messageId)
  const [msg] = await db
    .select(msgRec)
    .return((m) => ({ pinned: m.pinned }))
  await db.update(msgRec).set({ pinned: !msg?.pinned })
}
