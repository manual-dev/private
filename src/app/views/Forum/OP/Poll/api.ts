import { rawId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export interface OpPollOption {
  id: string
  label: string
  votes: number
}

export interface OpPoll {
  question: string
  statusLabel: string
  closesIn: string
  pickedOptionId: string | null
  options: OpPollOption[]
}

export async function getOpPoll(
  threadId: string
): Promise<OpPoll | null> {
  const [poll, pollErr] = await surqlOne<{
    question: string
    status_label?: string
    closes_in?: string
    picked_option_id?: string | null
    options?: OpPollOption[]
  }>`
    SELECT question, status_label, closes_in, picked_option_id, options
    FROM forum_poll
    WHERE thread = type::record('forum_thread', ${rawId(threadId)})
    LIMIT 1
  `

  if (pollErr) {
    throw pollErr
  }

  if (!poll) {
    return null
  }

  return {
    question: poll.question,
    statusLabel: poll.status_label ?? 'Open',
    closesIn: poll.closes_in ?? '',
    pickedOptionId: poll.picked_option_id ?? null,
    options: Array.isArray(poll.options) ? poll.options : []
  }
}

export async function votePollOption({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  const optionId =
    typeof data.optionId === 'string' ? data.optionId : ''
  if (!threadId || !optionId) {
    return
  }

  const [poll, err] = await surqlOne<{
    id: string
    picked_option_id?: string | null
    options?: OpPollOption[]
  }>`
    SELECT id, picked_option_id, options
    FROM forum_poll
    WHERE thread = type::record('forum_thread', ${rawId(threadId)})
    LIMIT 1
  `
  if (err || !poll) {
    return
  }

  const prev = poll.picked_option_id ?? null
  const options = Array.isArray(poll.options) ? poll.options : []

  if (prev === optionId) {
    const nextOptions = options.map((o) =>
      o.id === optionId ? { ...o, votes: Math.max(0, o.votes - 1) } : o
    )
    await surql`
      UPDATE type::record('forum_poll', ${rawId(poll.id)})
      SET options = ${nextOptions}, picked_option_id = NONE
    `
    return
  }

  const nextOptions = options.map((o) => {
    if (o.id === prev) {
      return { ...o, votes: Math.max(0, o.votes - 1) }
    }
    if (o.id === optionId) {
      return { ...o, votes: o.votes + 1 }
    }
    return o
  })

  await surql`
    UPDATE type::record('forum_poll', ${rawId(poll.id)})
    SET options = ${nextOptions}, picked_option_id = ${optionId}
  `
}
