import { sql } from '#database'
import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleThreadVote({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) return

  await sql`
    UPDATE forum_threads
    SET votes = CASE WHEN upvoted = 1 THEN MAX(0, votes - 1) ELSE votes + 1 END,
        upvoted = CASE WHEN upvoted = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}

export async function toggleThreadReaction({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji : ''
  if (!threadId || !emoji) return

  await sql`
    UPDATE forum_reactions
    SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
        active = CASE WHEN active = 1 THEN 0 ELSE 1 END
    WHERE target_type = 'thread' AND target_id = ${threadId} AND emoji = ${emoji}
  `
}

export async function toggleThreadUnread({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) return

  await sql`
    UPDATE forum_threads
    SET unread = CASE WHEN unread = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}

export async function votePollOption({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  const optionId = typeof data.optionId === 'string' ? data.optionId : ''
  if (!threadId || !optionId) return

  const [rows, err] = await sql<{ picked_option_id: string | null }>`
    SELECT picked_option_id FROM forum_polls WHERE thread_id = ${threadId} LIMIT 1
  `
  if (err || !rows[0]) return

  const prev = rows[0].picked_option_id
  if (prev === optionId) {
    await sql`
      UPDATE forum_poll_options SET votes = MAX(0, votes - 1) WHERE id = ${optionId} AND thread_id = ${threadId}
    `
    await sql`
      UPDATE forum_polls SET picked_option_id = NULL WHERE thread_id = ${threadId}
    `
    return
  }

  if (prev) {
    await sql`
      UPDATE forum_poll_options SET votes = MAX(0, votes - 1) WHERE id = ${prev} AND thread_id = ${threadId}
    `
  }

  await sql`
    UPDATE forum_poll_options SET votes = votes + 1 WHERE id = ${optionId} AND thread_id = ${threadId}
  `
  await sql`
    UPDATE forum_polls SET picked_option_id = ${optionId} WHERE thread_id = ${threadId}
  `
}
