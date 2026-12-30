import { surql } from '#database'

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

  const [rows] = await surql<{
    poll?: {
      question: string
      closesIn: string
      options: Array<{ id: string; label: string; votes: number }>
    }
    poll_json?: string | null
  }>`
    SELECT poll, poll_json FROM type::record('social_post', ${postId}) LIMIT 1
  `
  const row = rows?.[0]
  if (!row) {
    return
  }

  try {
    const poll =
      row.poll ??
      (row.poll_json
        ? (JSON.parse(row.poll_json) as {
            question: string
            closesIn: string
            options: Array<{ id: string; label: string; votes: number }>
          })
        : null)
    if (!poll) {
      return
    }
    const nextOptions = poll.options.map((opt) =>
      opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
    )
    const nextPoll = { ...poll, options: nextOptions }
    await surql`
      UPDATE type::record('social_post', ${postId})
      SET poll = ${nextPoll}, poll_json = ${JSON.stringify(nextPoll)}
    `
  } catch {
    // Ignore malformed poll payload.
  }
}
