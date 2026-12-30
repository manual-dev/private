import { sql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadVote({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await sql`
    UPDATE forum_threads
    SET votes = CASE WHEN upvoted = 1 THEN MAX(0, votes - 1) ELSE votes + 1 END,
        upvoted = CASE WHEN upvoted = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}

export async function toggleThreadReaction({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji : ''
  if (!threadId || !emoji) {
    return
  }

  await sql`
    UPDATE forum_reactions
    SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
        active = CASE WHEN active = 1 THEN 0 ELSE 1 END
    WHERE target_type = 'thread' AND target_id = ${threadId} AND emoji = ${emoji}
  `
}
