import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function getComposerConv(convId: string): Promise<{
  id: string
  name: string
  typingText: string | null
} | null> {
  const db = await getOrm()
  const [row] = await db
    .select(new RecordId('chat_channel', idStr(convId)))
    .return((c) => ({
      id: c.id,
      name: c.name,
      typing_text: c.typing_text
    }))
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

  const db = await getOrm()
  const chRec = new RecordId('chat_channel', convId)
  const [last] = await db
    .select('chat_message')
    .where((m) => m.channel.eq(chRec))
    .orderBy('sort_order', 'DESC')
    .limit(1)
    .return((m) => ({ sort_order: m.sort_order }))
  const sortOrder = Number(last?.sort_order ?? 0) + 1

  await db.create('chat_message').set({
    channel: chRec,
    author: new RecordId('user', user.id),
    sort_order: sortOrder,
    body: text,
    kind: isDecision ? 'decision' : 'default',
    decision_status: isDecision ? 'Open' : undefined,
    pinned: isDecision,
    edited: false,
    media,
    mention_ids: [],
    created_at: new Date()
  })
}
