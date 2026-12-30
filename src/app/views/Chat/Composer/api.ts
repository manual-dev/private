import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

export async function getComposerConv(convId: string): Promise<{
  id: string
  name: string
  typingText: string | null
} | null> {
  const [rows, err] = await sql<{
    id: string
    name: string
    typing_text: string | null
  }>`
    SELECT id, name, typing_text FROM chat_conversations WHERE id = ${convId} LIMIT 1
  `
  if (err) {
    throw err
  }
  const row = rows[0]
  if (!row) {
    return null
  }
  return { id: row.id, name: row.name, typingText: row.typing_text }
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
  const convId =
    typeof data.convId === 'string' ? data.convId.trim() : ''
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
  const mediaJson = validMediaUrl
    ? JSON.stringify([
        {
          url: validMediaUrl,
          alt: rawMediaCaption || 'Attached image',
          caption: rawMediaCaption || ''
        }
      ])
    : null

  if (!convId || (!text && !validMediaUrl)) {
    return
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_messages WHERE conv_id = ${convId}
  `
  const sortOrder = (rows?.[0]?.max_order ?? 0) + 1
  const id = `m-${Date.now().toString(36)}`

  await sql`
    INSERT INTO chat_messages (
      id, conv_id, author_id, time_label, sort_order, text, kind, decision_status, pinned, media_json
    ) VALUES (
      ${id}, ${convId}, ${CHAT_CURRENT_USER_ID}, 'Just now', ${sortOrder}, ${text},
      ${isDecision ? 'decision' : 'default'}, ${isDecision ? 'Open' : null}, ${isDecision ? 1 : 0},
      ${mediaJson}
    )
  `
}
