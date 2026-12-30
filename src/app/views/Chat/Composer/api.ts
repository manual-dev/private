import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function getComposerConv(convId: string): Promise<{
  id: string
  name: string
  typingText: string | null
} | null> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [Array<{ id: RecordId; name: string; typing_text?: string | null }>]
    >(surql`
      SELECT id, name, typing_text
      FROM ${new RecordId('chat_channel', idStr(convId))}
      LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  if (!row) return null
  return {
    id: idStr(row.id),
    name: row.name,
    typingText: row.typing_text ?? null
  }
}

function safeMediaUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    return null
  }
  return null
}

export async function sendChatMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const convId =
    typeof data.convId === 'string' ? idStr(data.convId.trim()) : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  const isDecision =
    data.isDecision === 'true' || data.isDecision === '1'
  const rawMediaUrl =
    typeof data.mediaUrl === 'string' ? data.mediaUrl.trim() : ''
  const rawMediaCaption =
    typeof data.mediaCaption === 'string'
      ? data.mediaCaption.trim()
      : ''
  const validMediaUrl = rawMediaUrl ? safeMediaUrl(rawMediaUrl) : null
  const media = validMediaUrl
    ? [
        {
          url: validMediaUrl,
          alt: rawMediaCaption || 'Attached image',
          caption: rawMediaCaption || ''
        }
      ]
    : []

  if (!convId || (!text && !validMediaUrl)) return

  const db = await getSession()
  const chRec = new RecordId('chat_channel', convId)
  const userRec = new RecordId('user', user.id)
  const [rows] = await db
    .query<[Array<{ sort_order?: number }>]>(surql`
      SELECT sort_order FROM chat_message
      WHERE channel = ${chRec}
      ORDER BY sort_order DESC
      LIMIT 1
    `)
    .collect()
  const sortOrder = Number(rows?.[0]?.sort_order ?? 0) + 1
  const id = `m-${Date.now().toString(36)}`

  await db
    .query(surql`
      CREATE ${new RecordId('chat_message', id)} CONTENT {
        channel: ${chRec},
        author: ${userRec},
        sort_order: ${sortOrder},
        body: ${text},
        kind: ${isDecision ? 'decision' : 'default'},
        decision_status: ${isDecision ? 'Open' : undefined},
        pinned: ${isDecision},
        edited: false,
        media: ${media},
        mention_ids: [],
        created_at: time::now()
      }
    `)
    .collect()
}
