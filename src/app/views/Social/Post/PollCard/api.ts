import { sql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function voteSocialPoll({
  data
}: ActionContext): Promise<void> {
  const postId =
    typeof data.postId === 'string' ? data.postId.trim() : ''
  const optionId =
    typeof data.optionId === 'string' ? data.optionId.trim() : ''
  if (!postId || !optionId) {
    return
  }

  const [rows] = await sql<{ poll_json: string | null }>`
    SELECT poll_json FROM social_posts WHERE id = ${postId} LIMIT 1
  `
  const raw = rows?.[0]?.poll_json
  if (!raw) {
    return
  }

  try {
    const poll = JSON.parse(raw) as {
      question: string
      closesIn: string
      options: Array<{ id: string; label: string; votes: number }>
    }
    const nextOptions = poll.options.map((opt) =>
      opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
    )
    await sql`
      UPDATE social_posts
      SET poll_json = ${JSON.stringify({ ...poll, options: nextOptions })}
      WHERE id = ${postId}
    `
  } catch {
    // Ignore malformed poll payload.
  }
}
