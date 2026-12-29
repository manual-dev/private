import { sql } from '#database'

import {
  CHAT_CURRENT_USER_ID,
  getChatConvMessages,
  getChatMembersMap
} from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type { ChatMember, ChatMessage } from '../types.ts'

export async function getChatContextPaneData(convId: string): Promise<{
  messages: ChatMessage[]
  members: Record<string, ChatMember>
  dmByMember: Map<string, string>
}> {
  const [messages, members, [dmRows, dmErr]] = await Promise.all([
    getChatConvMessages(convId),
    getChatMembersMap(),
    sql<{ id: string; member_id: string }>`
      SELECT id, member_id FROM chat_conversations WHERE kind = 'dm' AND member_id IS NOT NULL
    `
  ])
  if (dmErr) {
    throw dmErr
  }
  return {
    messages,
    members,
    dmByMember: new Map(dmRows.map((r) => [r.member_id, r.id]))
  }
}

export async function sendThreadReply({ data }: ActionContext): Promise<void> {
  const messageId = typeof data.messageId === 'string' ? data.messageId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!messageId || !text) {
    return
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_replies WHERE message_id = ${messageId}
  `
  const id = `r-${Date.now().toString(36)}`
  await sql`
    INSERT INTO chat_replies (id, message_id, author_id, time_label, sort_order, text)
    VALUES (${id}, ${messageId}, ${CHAT_CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.max_order ?? 0) + 1}, ${text})
  `
}

export async function toggleDecisionStatus({ data }: ActionContext): Promise<void> {
  const messageId = typeof data.messageId === 'string' ? data.messageId : ''
  if (!messageId) {
    return
  }

  await sql`
    UPDATE chat_messages
    SET decision_status = CASE WHEN decision_status = 'Agreed' THEN 'Open' ELSE 'Agreed' END
    WHERE id = ${messageId}
  `
}
