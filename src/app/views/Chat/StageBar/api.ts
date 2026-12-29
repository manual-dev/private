import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleConvHuddle({ data }: ActionContext): Promise<void> {
  const convId = typeof data.convId === 'string' ? data.convId.trim() : ''
  if (!convId) {
    return
  }

  await sql`
    UPDATE chat_conversations
    SET live_huddle_count = CASE WHEN live_huddle_count > 0 THEN live_huddle_count - 1 ELSE 1 END
    WHERE id = ${convId}
  `
}

export async function markConvRead({ data }: ActionContext): Promise<void> {
  const convId = typeof data.convId === 'string' ? data.convId.trim() : ''
  if (!convId) {
    return
  }

  await sql`
    UPDATE chat_conversations
    SET unread = 0, catchup_summary = NULL
    WHERE id = ${convId}
  `
}
