import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

export async function createPoll({
  data
}: ActionContext): Promise<void> {
  const convId =
    typeof data.convId === 'string' ? data.convId.trim() : ''
  const question =
    typeof data.question === 'string' ? data.question.trim() : ''
  const rawOptions =
    typeof data.options === 'string' ? data.options : ''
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
