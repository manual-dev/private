import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function addReaction({
  data
}: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId.trim() : ''
  const emoji =
    typeof data.emoji === 'string' ? data.emoji.trim() : ''
  if (!messageId || !emoji) {
    return
  }

  const [rows] = await sql<{ count: number; active: number }>`
    SELECT count, active FROM chat_reactions
    WHERE message_id = ${messageId} AND emoji = ${emoji}
    LIMIT 1
  `
  if (!rows?.length) {
    await sql`
      INSERT INTO chat_reactions (message_id, emoji, count, active)
      VALUES (${messageId}, ${emoji}, 1, 1)
    `
    return
  }

  await sql`
    UPDATE chat_reactions
    SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
        active = CASE WHEN active = 1 THEN 0 ELSE 1 END
    WHERE message_id = ${messageId} AND emoji = ${emoji}
  `
}
