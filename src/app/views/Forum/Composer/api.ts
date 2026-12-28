import { sql } from '#database'
import { CURRENT_USER_ID } from '../queries.ts'
import type { ActionContext } from '../../../../framework/jsx.ts'

const LINE_SPLIT_RE = /\r?\n/

export async function postReply({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  const parentId =
    typeof data.parentId === 'string' && data.parentId.trim()
      ? data.parentId.trim()
      : null

  if (!threadId || !body) {
    return
  }

  const paragraphs = body
    .split(LINE_SPLIT_RE)
    .map((line) => line.trim())
    .filter(Boolean)

  if (!paragraphs.length) {
    return
  }

  const id = `r-${Date.now().toString(36)}`
  const nowSec = Math.floor(Date.now() / 1000)

  await sql`
    INSERT INTO forum_replies (
      id, thread_id, parent_id, author_id, time_label, created_at,
      votes, upvoted, is_solution, paragraphs_json, is_own
    ) VALUES (
      ${id}, ${threadId}, ${parentId}, ${CURRENT_USER_ID}, 'Just now', ${nowSec},
      1, 1, 0, ${JSON.stringify(paragraphs)}, 1
    )
  `

  await sql`
    UPDATE forum_threads
    SET time_label = 'Just now', updated_label = 'Updated just now'
    WHERE id = ${threadId}
  `
}
