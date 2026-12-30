import { sql } from '#database'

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
  const [pollRows, pollErr] = await sql<{
    question: string
    status_label: string
    closes_in: string
    picked_option_id: string | null
  }>`
    SELECT question, status_label, closes_in, picked_option_id
    FROM forum_polls
    WHERE thread_id = ${threadId}
    LIMIT 1
  `

  if (pollErr) {
    throw pollErr
  }

  const poll = pollRows[0]
  if (!poll) {
    return null
  }

  const [optRows, optErr] = await sql<OpPollOption>`
    SELECT id, label, votes
    FROM forum_poll_options
    WHERE thread_id = ${threadId}
    ORDER BY sort_order ASC
  `

  if (optErr) {
    throw optErr
  }

  return {
    question: poll.question,
    statusLabel: poll.status_label,
    closesIn: poll.closes_in,
    pickedOptionId: poll.picked_option_id,
    options: optRows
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

  const [rows, err] = await sql<{ picked_option_id: string | null }>`
    SELECT picked_option_id FROM forum_polls WHERE thread_id = ${threadId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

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
