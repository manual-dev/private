import { rawId, surql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadUnread({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await surql`
    UPDATE type::record('forum_thread', ${rawId(threadId)})
    SET unread = !unread
  `
}
