import { sql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadUnread({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await sql`
    UPDATE forum_threads
    SET unread = CASE WHEN unread = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}
