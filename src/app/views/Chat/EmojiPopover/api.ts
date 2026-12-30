import { asRoot, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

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

  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: string }>`
      SELECT id FROM reacted
      WHERE in = type::record('user', ${CHAT_CURRENT_USER_ID})
        AND out = type::record('chat_message', ${messageId})
        AND emoji = ${emoji}
      LIMIT 1
    `
    if (existing) {
      await surqlOne`
        DELETE reacted
        WHERE in = type::record('user', ${CHAT_CURRENT_USER_ID})
          AND out = type::record('chat_message', ${messageId})
          AND emoji = ${emoji}
      `
      return
    }
    await surqlOne`
      RELATE type::record('user', ${CHAT_CURRENT_USER_ID})->reacted->type::record('chat_message', ${messageId})
      SET emoji = ${emoji}, created_at = time::unix(time::now())
    `
  })
}
