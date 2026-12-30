import { asRoot, rawId, recordId, surql, surqlBatch, surqlOne } from '#database'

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

export async function getChatContextPaneData(
  convId: string
): Promise<{
  messages: ContextMessage[]
  members: Record<string, ContextMember>
  dmByMember: Map<string, string>
}> {
  const chRec = recordId('chat_channel', convId)
  const [results, err] = await surqlBatch`
    SELECT id, author, time_label, text, body, kind, decision_status, pinned,
           media_json, code_filename, code_lang, code_body,
           file_ext, file_name, file_meta, file_summary, photo_json
    FROM chat_message
    WHERE channel = ${chRec}
    ORDER BY sort_order ASC, created_at ASC;
    SELECT in, out FROM replied_to WHERE out.channel = ${chRec};
    SELECT id, name, role, avatar, presence, illustrated FROM user;
    SELECT id, member_id FROM chat_channel WHERE kind = 'dm' AND member_id != NONE;
  `
  if (err) {
    throw err
  }

  const msgRows = (results[0] ?? []) as Array<{
    id: string
    author?: string
    time_label?: string
    text?: string
    body?: string
    kind?: string
    decision_status?: 'Agreed' | 'Open' | null
    pinned?: boolean
    media_json?: string | null
    code_filename?: string | null
    code_lang?: string | null
    code_body?: string | null
    file_ext?: string | null
    file_name?: string | null
    file_meta?: string | null
    file_summary?: string | null
    photo_json?: string | null
  }>
  const replyEdges = (results[1] ?? []) as Array<{
    in: string
    out: string
  }>
  const memberRows = (results[2] ?? []) as Array<{
    id: string
    name: string
    role?: string
    avatar?: string
    presence?: string
    illustrated?: boolean
  }>
  const dmRows = (results[3] ?? []) as Array<{
    id: string
    member_id: string
  }>

  const msgById = new Map(msgRows.map((m) => [rawId(m.id), m]))
  const repliesByMsg = new Map<string, ContextReply[]>()
  for (const edge of replyEdges) {
    const replyId = rawId(edge.in)
    const parentId = rawId(edge.out)
    const replyRow = msgById.get(replyId)
    if (!replyRow) {
      continue
    }
    const list = repliesByMsg.get(parentId) ?? []
    list.push({
      id: replyId,
      authorId: rawId(replyRow.author),
      time: replyRow.time_label ?? 'Just now',
      text: replyRow.text ?? replyRow.body ?? '',
      photo: parseJson<ContextMedia>(replyRow.photo_json)
    })
    repliesByMsg.set(parentId, list)
  }

  const members: Record<string, ContextMember> = {}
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

  const messages: ContextMessage[] = msgRows.map((row) => {
    const id = rawId(row.id)
    return {
      id,
      authorId: rawId(row.author),
      time: row.time_label ?? 'Just now',
      text: row.text ?? row.body ?? '',
      kind: row.kind === 'decision' ? 'decision' : undefined,
      decisionStatus: row.decision_status ?? undefined,
      pinned: Boolean(row.pinned),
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
      replies: repliesByMsg.get(id) ?? []
    }
  })

  return {
    messages,
    members,
    dmByMember: new Map(
      dmRows.map((r) => [r.member_id, rawId(r.id)])
    )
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

  await asRoot(async () => {
    const parentRec = recordId('chat_message', messageId)
    const userRec = recordId('user', CHAT_CURRENT_USER_ID)
    const [results] = await surqlBatch`
      SELECT channel FROM ${parentRec};
      SELECT sort_order FROM chat_message ORDER BY sort_order DESC LIMIT 1;
    `
    const parentRows = (results[0] ?? []) as Array<{ channel?: string }>
    const sortRows = (results[1] ?? []) as Array<{ sort_order?: number }>
    const channelId = parentRows[0]?.channel
      ? rawId(parentRows[0].channel)
      : ''
    const sortOrder = (sortRows[0]?.sort_order ?? 0) + 1
    const id = `r-${Date.now().toString(36)}`
    const replyRec = recordId('chat_message', id)
    // WHY: pass a RecordId (not a string) so SurrealDB links the channel relation properly.
    const channelRec = channelId
      ? recordId('chat_channel', channelId)
      : null
    await surql`
      CREATE ${replyRec} CONTENT {
        channel: ${channelRec},
        author: ${userRec},
        time_label: 'Just now',
        sort_order: ${sortOrder},
        body: ${text},
        text: ${text},
        kind: 'default',
        pinned: false,
        bookmarked: false,
        created_at: time::unix(time::now())
      };
      RELATE ${userRec}->authored->${replyRec};
      RELATE ${replyRec}->replied_to->${parentRec};
    `
  })
}

export async function toggleDecisionStatus({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await asRoot(async () => {
    const msgRec = recordId('chat_message', messageId)
    const [row] = await surqlOne<{ decision_status?: string }>`
      SELECT decision_status FROM ${msgRec}
    `
    const next = row?.decision_status === 'Agreed' ? 'Open' : 'Agreed'
    await surql`
      UPDATE ${msgRec}
      SET decision_status = ${next}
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
    const msgRec = recordId('chat_message', messageId)
    const [row] = await surqlOne<{ pinned?: boolean }>`
      SELECT pinned FROM ${msgRec}
    `
    await surql`
      UPDATE ${msgRec}
      SET pinned = ${!row?.pinned}
    `
  })
}
