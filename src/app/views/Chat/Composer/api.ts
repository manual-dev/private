import { sql } from '#database'

import { CHAT_CURRENT_USER_ID } from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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

export async function sendChatMessage({ data }: ActionContext): Promise<void> {
  const convId = typeof data.convId === 'string' ? data.convId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  const isDecision = data.isDecision === 'true' || data.isDecision === '1'
  const rawMediaUrl =
    typeof data.mediaUrl === 'string' ? data.mediaUrl.trim() : ''
  const rawMediaCaption =
    typeof data.mediaCaption === 'string' ? data.mediaCaption.trim() : ''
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
