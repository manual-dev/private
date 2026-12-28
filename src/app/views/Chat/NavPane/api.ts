import { sql } from '#database'
import { CURRENT_USER_ID } from '../queries.ts'
import type { ActionContext } from '../../../../framework/jsx.ts'

export async function markAllRead(): Promise<void> {
  await sql`UPDATE chat_conversations SET unread = 0`
}

export async function updatePresence({ data }: ActionContext): Promise<void> {
  const presence = typeof data.presence === 'string' ? data.presence : ''
  if (!['Active', 'Deep focus', 'In a huddle', 'Away'].includes(presence)) {
    return
  }
  await sql`
    UPDATE chat_members SET presence = ${presence} WHERE id = ${CURRENT_USER_ID}
  `
}
