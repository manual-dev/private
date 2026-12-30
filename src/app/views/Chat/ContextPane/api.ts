import { RecordId, getSession, idStr, surql } from '#database'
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
  const db = await getSession()

  const [msgRows, replyEdges, memberRows, dmRows] = await db
    .query<
      [
        Array<{
          id: RecordId
          author?: RecordId
          created_at?: string
          body?: string
          kind?: string
          decision_status?: 'Agreed' | 'Open' | null
          pinned?: boolean
          media?: ContextMedia[]
          code?: ContextCodeBlock | null
          file?: ContextFile | null
        }>,
        Array<{ in: RecordId; out: RecordId }>,
        Array<{
          id: RecordId
          name: string
          role?: string
          avatar?: string
          presence?: string
          illustrated?: boolean
        }>,
        Array<{ id: RecordId; member_id?: RecordId }>
      ]
    >(surql`
      SELECT id, author, created_at, body, kind, decision_status, pinned,
             media, code, file
      FROM chat_message
      WHERE channel = ${chRec}
      ORDER BY sort_order ASC, created_at ASC;

      SELECT in, out FROM replied_to WHERE out.channel = ${chRec};

      SELECT id, name, role, avatar, presence, illustrated FROM user;

      SELECT id, member_id FROM chat_channel WHERE kind = 'dm' AND member_id != NONE;
    `)
    .collect()

  const msgById = new Map((msgRows ?? []).map((m) => [idStr(m.id), m]))
  const repliesByMsg = new Map<string, ContextReply[]>()
  for (const edge of replyEdges ?? []) {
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

  const members: Record<string, ContextMember> = {}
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

  const messages: ContextMessage[] = (msgRows ?? []).map((row) => {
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
      file:
        row.file && row.file.name
          ? row.file
          : undefined,
      replies: repliesByMsg.get(id) ?? []
    }
  })

  return {
    messages,
    members,
    dmByMember: new Map(
      (dmRows ?? [])
        .filter((r) => r.member_id)
        .map((r) => [idStr(r.member_id!), idStr(r.id)])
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

  const db = await getSession()
  const parentRec = new RecordId('chat_message', messageId)
  const userRec = new RecordId('user', user.id)
  const [parentRows, sortRows] = await db
    .query<[Array<{ channel?: RecordId }>, Array<{ sort_order?: number }>]>(surql`
      SELECT channel FROM ${parentRec} LIMIT 1;
      SELECT sort_order FROM chat_message ORDER BY sort_order DESC LIMIT 1;
    `)
    .collect()
  const channelRec = parentRows?.[0]?.channel
  if (!channelRec) return

  const sortOrder = Number(sortRows?.[0]?.sort_order ?? 0) + 1
  const replyRec = new RecordId('chat_message', `r-${Date.now().toString(36)}`)
  await db
    .query(surql`
      CREATE ${replyRec} CONTENT {
        channel: ${channelRec},
        author: ${userRec},
        sort_order: ${sortOrder},
        body: ${text},
        kind: 'default',
        pinned: false,
        edited: false,
        media: [],
        mention_ids: [],
        created_at: time::now()
      };
      RELATE ${replyRec}->replied_to->${parentRec};
    `)
    .collect()
}

export async function toggleDecisionStatus({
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
    .query<[Array<{ decision_status?: string }>]>(surql`
      SELECT decision_status FROM ${msgRec} LIMIT 1
    `)
    .collect()
  const next = rows?.[0]?.decision_status === 'Agreed' ? 'Open' : 'Agreed'
  await db
    .query(surql`UPDATE ${msgRec} SET decision_status = ${next}`)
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
