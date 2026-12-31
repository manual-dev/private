import { RecordId, and, getOrm, idStr, toRecordId } from '#db'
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
  const tRec = toRecordId('forum_thread', threadId)
  if (!tRec) return null
  const [user, db] = await Promise.all([getCurrentUser(), getOrm()])

  const [poll] = await db
    .select('forum_poll')
    .where((p) => p.thread.eq(tRec))
    .limit(1)
    .return((p) => ({
      id: p.id,
      question: p.question,
      status_label: p.status_label,
      closes_in: p.closes_in,
      options: p.options
    }))

  if (!poll) return null

  let pickedOptionId: string | null = null
  if (user) {
    const userRec = new RecordId('user', idStr(user.id))
    const [vote] = await db
      .select('voted')
      .where((v) => and(v.in.eq(userRec as never), v.out.eq(poll.id as never)))
      .limit(1)
      .return((v) => ({ option_id: v.option_id }))
    pickedOptionId = vote?.option_id ?? null
  }

  return {
    question: poll.question,
    statusLabel: poll.status_label ?? 'Open',
    closesIn: poll.closes_in ?? '',
    pickedOptionId,
    options: Array.isArray(poll.options)
      ? (poll.options as unknown as OpPollOption[])
      : []
  }
}

export async function votePollOption({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  const optionId =
    typeof data.optionId === 'string' ? data.optionId.trim() : ''
  if (!threadRec || !optionId) return

  const db = await getOrm()
  const userRec = new RecordId('user', idStr(user.id))
  const [poll] = await db
    .select('forum_poll')
    .where((p) => p.thread.eq(threadRec))
    .limit(1)
    .return((p) => ({ id: p.id, options: p.options }))

  if (!poll) return

  const [existing] = await db
    .select('voted')
    .where((v) => and(v.in.eq(userRec as never), v.out.eq(poll.id as never)))
    .limit(1)
    .return((v) => ({ id: v.id, option_id: v.option_id }))

  const prev = existing?.option_id ?? null
  const options = Array.isArray(poll.options)
    ? (poll.options as unknown as OpPollOption[])
    : []

  if (prev === optionId) {
    const nextOptions = options.map((o) =>
      o.id === optionId ? { ...o, votes: Math.max(0, o.votes - 1) } : o
    )
    await db.batch(
      db
        .delete('voted')
        .where((v) => and(v.in.eq(userRec as never), v.out.eq(poll.id as never))),
      db
        .update('forum_poll')
        .where((p) => p.id.eq(poll.id))
        .merge({ options: nextOptions as never })
    )
    return
  }

  const nextOptions = options.map((o) => {
    if (o.id === prev) return { ...o, votes: Math.max(0, o.votes - 1) }
    if (o.id === optionId) return { ...o, votes: o.votes + 1 }
    return o
  })

  if (existing) {
    await db.batch(
      db
        .update('voted')
        .where((v) => and(v.in.eq(userRec as never), v.out.eq(poll.id as never)))
        .merge({ option_id: optionId } as never),
      db
        .update('forum_poll')
        .where((p) => p.id.eq(poll.id))
        .merge({ options: nextOptions as never })
    )
  } else {
    await db.batch(
      db.relate('voted', userRec, poll.id).set({ option_id: optionId } as never),
      db
        .update('forum_poll')
        .where((p) => p.id.eq(poll.id))
        .merge({ options: nextOptions as never })
    )
  }
}
