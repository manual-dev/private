import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function createPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const convId =
    typeof data.convId === 'string' ? idStr(data.convId.trim()) : ''
  const question =
    typeof data.question === 'string' ? data.question.trim() : ''
  const rawOptions =
    typeof data.options === 'string' ? data.options : ''
  const options = rawOptions
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6)

  if (!convId || !question || options.length < 2) return

  const stamp = Date.now().toString(36)
  const msgRec = new RecordId('chat_message', `m-poll-${stamp}`)
  const pollRec = new RecordId('chat_poll', `pl-${stamp}`)
  const chRec = new RecordId('chat_channel', convId)
  const userRec = new RecordId('user', user.id)
  const pollOptions = options.map((label) => ({ label, votes: 0 }))

  const db = await getOrm()
  const [last] = await db
    .select('chat_message')
    .where((m) => m.channel.eq(chRec))
    .orderBy('sort_order', 'DESC')
    .limit(1)
    .return((m) => ({ sort_order: m.sort_order }))
  const sortOrder = Number(last?.sort_order ?? 0) + 1
  const now = new Date()

  await db.create('chat_message', idStr(msgRec)).set({
    channel: chRec,
    author: userRec,
    sort_order: sortOrder,
    body: `Poll: ${question}`,
    kind: 'default',
    pinned: false,
    edited: false,
    media: [],
    mention_ids: [],
    created_at: now
  })
  await db.create('chat_poll', idStr(pollRec)).set({
    message: msgRec,
    question,
    options: pollOptions,
    created_at: now
  })
}
