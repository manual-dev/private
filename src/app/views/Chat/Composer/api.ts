import { sql } from '#database'

import { CHAT_CURRENT_USER_ID } from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function sendChatMessage({ data }: ActionContext): Promise<void> {
  const convId = typeof data.convId === 'string' ? data.convId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  const isDecision = data.isDecision === 'true' || data.isDecision === '1'
  if (!convId || !text) {
    return
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_messages WHERE conv_id = ${convId}
  `
  const sortOrder = (rows?.[0]?.max_order ?? 0) + 1
  const id = `m-${Date.now().toString(36)}`

  await sql`
    INSERT INTO chat_messages (
      id, conv_id, author_id, time_label, sort_order, text, kind, decision_status, pinned
    ) VALUES (
      ${id}, ${convId}, ${CHAT_CURRENT_USER_ID}, 'Just now', ${sortOrder}, ${text},
      ${isDecision ? 'decision' : 'default'}, ${isDecision ? 'Open' : null}, ${isDecision ? 1 : 0}
    )
  `
}
