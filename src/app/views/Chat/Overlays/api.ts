import { sql } from '#database'

import { CHAT_CURRENT_USER_ID } from '../api.ts'
import { slugifyChannelName } from '../utils.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function createChannel({ data }: ActionContext): Promise<Response> {
  const rawName = typeof data.name === 'string' ? data.name.trim() : ''
  const topic = typeof data.topic === 'string' ? data.topic.trim() : ''
  const id = slugifyChannelName(rawName)
  if (!id) {
    return new Response(null, { status: 400 })
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_conversations
  `
  await sql`
    INSERT OR IGNORE INTO chat_conversations (id, kind, name, topic, unread, date_label, sort_order)
    VALUES (${id}, 'channel', ${id}, ${topic || 'New channel'}, 0, 'Today', ${(rows?.[0]?.max_order ?? 0) + 1})
  `

  return new Response(null, {
    status: 303,
    headers: { Location: `/chat/${encodeURIComponent(id)}` }
  })
}

export async function createPoll({ data }: ActionContext): Promise<void> {
  const convId = typeof data.convId === 'string' ? data.convId.trim() : ''
  const question = typeof data.question === 'string' ? data.question.trim() : ''
  const rawOptions = typeof data.options === 'string' ? data.options : ''
  const options = rawOptions
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6)

  if (!convId || !question || options.length < 2) {
    return
  }

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order
    FROM chat_messages
    WHERE conv_id = ${convId}
  `
  const sortOrder = (rows?.[0]?.max_order ?? 0) + 1
  const stamp = Date.now().toString(36)
  const msgId = `m-poll-${stamp}`
  const pollId = `pl-${stamp}`

  await sql`
    INSERT INTO chat_messages (
      id, conv_id, author_id, time_label, sort_order, text, kind, pinned
    ) VALUES (
      ${msgId}, ${convId}, ${CHAT_CURRENT_USER_ID}, 'Just now', ${sortOrder},
      ${`Poll: ${question}`}, 'default', 0
    )
  `
  await sql`
    INSERT INTO chat_polls (id, message_id, question)
    VALUES (${pollId}, ${msgId}, ${question})
  `
  for (let i = 0; i < options.length; i += 1) {
    await sql`
      INSERT INTO chat_poll_options (poll_id, idx, label, votes)
      VALUES (${pollId}, ${i}, ${options[i]}, 0)
    `
  }
}

export async function addReaction({ data }: ActionContext): Promise<void> {
  const messageId =
    typeof data.messageId === 'string' ? data.messageId.trim() : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''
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
