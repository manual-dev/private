import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../../lib/auth.ts'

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
  const user = await getCurrentUser()
  const tRec = new RecordId('forum_thread', idStr(threadId))
  const db = await getSession()

  const [polls] = await db
    .query<
      [
        Array<{
          id: RecordId
          question: string
          status_label?: string
          closes_in?: string
          options?: OpPollOption[]
        }>
      ]
    >(surql`
      SELECT id, question, status_label, closes_in, options
      FROM forum_poll
      WHERE thread = ${tRec}
      LIMIT 1
    `)
    .collect()

  const poll = polls?.[0]
  if (!poll) return null

  let pickedOptionId: string | null = null
  if (user) {
    const [votes] = await db
      .query<[Array<{ option_id?: string | null }>]>(surql`
        SELECT option_id FROM voted
        WHERE in = ${new RecordId('user', user.id)} AND out = ${poll.id}
        LIMIT 1
      `)
      .collect()
    pickedOptionId = votes?.[0]?.option_id ?? null
  }

  return {
    question: poll.question,
    statusLabel: poll.status_label ?? 'Open',
    closesIn: poll.closes_in ?? '',
    pickedOptionId,
    options: Array.isArray(poll.options) ? poll.options : []
  }
}

export async function votePollOption({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  const optionId =
    typeof data.optionId === 'string' ? data.optionId.trim() : ''
  if (!threadId || !optionId) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const [polls] = await db
    .query<[Array<{ id: RecordId; options?: OpPollOption[] }>]>(surql`
      SELECT id, options FROM forum_poll
      WHERE thread = ${new RecordId('forum_thread', threadId)}
      LIMIT 1
    `)
    .collect()

  const poll = polls?.[0]
  if (!poll) return

  const [existing] = await db
    .query<[Array<{ id: RecordId; option_id?: string }>]>(surql`
      SELECT id, option_id FROM voted
      WHERE in = ${userRec} AND out = ${poll.id}
      LIMIT 1
    `)
    .collect()

  const prev = existing?.[0]?.option_id ?? null
  const options = Array.isArray(poll.options) ? poll.options : []

  if (prev === optionId) {
    const nextOptions = options.map((o) =>
      o.id === optionId ? { ...o, votes: Math.max(0, o.votes - 1) } : o
    )
    await db
      .query(surql`
        DELETE voted WHERE in = ${userRec} AND out = ${poll.id};
        UPDATE ${poll.id} SET options = ${nextOptions};
      `)
      .collect()
    return
  }

  const nextOptions = options.map((o) => {
    if (o.id === prev) return { ...o, votes: Math.max(0, o.votes - 1) }
    if (o.id === optionId) return { ...o, votes: o.votes + 1 }
    return o
  })

  if (existing?.[0]) {
    await db
      .query(surql`
        UPDATE voted SET option_id = ${optionId}
        WHERE in = ${userRec} AND out = ${poll.id};
        UPDATE ${poll.id} SET options = ${nextOptions};
      `)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${userRec}->voted->${poll.id} SET option_id = ${optionId};
        UPDATE ${poll.id} SET options = ${nextOptions};
      `)
      .collect()
  }
}
