import { sql } from '#database'
import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleReaction({ data }: ActionContext): Promise<void> {
  const messageId = typeof data.messageId === 'string' ? data.messageId : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji : ''
  if (!messageId || !emoji) return

  await sql`
    UPDATE chat_reactions
    SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
        active = CASE WHEN active = 1 THEN 0 ELSE 1 END
    WHERE message_id = ${messageId} AND emoji = ${emoji}
  `
}

export async function togglePin({ data }: ActionContext): Promise<void> {
  const messageId = typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) return

  await sql`
    UPDATE chat_messages
    SET pinned = CASE WHEN pinned = 1 THEN 0 ELSE 1 END
    WHERE id = ${messageId}
  `
}

export async function toggleSave({ data }: ActionContext): Promise<void> {
  const messageId = typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) return

  await sql`
    UPDATE chat_messages
    SET bookmarked = CASE WHEN bookmarked = 1 THEN 0 ELSE 1 END
    WHERE id = ${messageId}
  `
}

export async function deleteMessage({ data }: ActionContext): Promise<void> {
  const messageId = typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) return

  await sql`DELETE FROM chat_messages WHERE id = ${messageId}`
}

export async function votePoll({ data }: ActionContext): Promise<void> {
  const pollId = typeof data.pollId === 'string' ? data.pollId : ''
  const idx = Number(data.idx)
  if (!pollId || !Number.isInteger(idx)) return

  const [rows, err] = await sql<{ picked_option_idx: number | null }>`
    SELECT picked_option_idx FROM chat_polls WHERE id = ${pollId} LIMIT 1
  `
  if (err || !rows[0]) return

  const prev = rows[0].picked_option_idx
  if (prev === idx) {
    await sql`UPDATE chat_poll_options SET votes = MAX(0, votes - 1) WHERE poll_id = ${pollId} AND idx = ${idx}`
    await sql`UPDATE chat_polls SET picked_option_idx = NULL WHERE id = ${pollId}`
    return
  }

  if (prev !== null && prev !== undefined) {
    await sql`UPDATE chat_poll_options SET votes = MAX(0, votes - 1) WHERE poll_id = ${pollId} AND idx = ${prev}`
  }
  await sql`UPDATE chat_poll_options SET votes = votes + 1 WHERE poll_id = ${pollId} AND idx = ${idx}`
  await sql`UPDATE chat_polls SET picked_option_idx = ${idx} WHERE id = ${pollId}`
}
