import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface LoungeMember {
  id: string
  name: string
  mood: string
  avatar: string
  illus: boolean
}

interface PollOption {
  label: string
  votes: number
}

interface QueueItem {
  id: string
  title: string
  ytId: string
  by: string
  duration: string
  thumb: string
  votes: number
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function getLoungeMembersMap(): Promise<
  Record<string, LoungeMember>
> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          name: string
          mood?: string
          avatar?: string
          illustrated?: boolean
        }>
      ]
    >(surql`SELECT id, name, mood, avatar, illustrated FROM user`)
    .collect()
  const out: Record<string, LoungeMember> = {}
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    out[id] = {
      id,
      name: row.name,
      mood: row.mood ?? '',
      avatar: row.avatar ?? '',
      illus: Boolean(row.illustrated)
    }
  }
  return out
}

export async function dismissHangoutPin({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getSession()
  await db
    .query(surql`UPDATE ${new RecordId('hangout_room', roomId)} SET pinned = ''`)
    .collect()
}

export async function postHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const text = str(data.text).slice(0, 500)
  if (!roomId || !text) return

  const spoiler = data.spoiler === 'true' || data.spoiler === 'on'
  const replyTo = str(data.replyTo) || undefined
  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)
  const [maxRows] = await db
    .query<[Array<{ sort_order?: number }>]>(surql`
      SELECT sort_order FROM hangout_message
      WHERE room = ${roomRec}
      ORDER BY sort_order DESC
      LIMIT 1
    `)
    .collect()
  const nextOrder = Number(maxRows?.[0]?.sort_order ?? 0) + 1

  await db
    .query(surql`
      CREATE ${new RecordId('hangout_message', `msg-${Date.now()}`)} CONTENT {
        room: ${roomRec},
        author: ${new RecordId('user', user.id)},
        body: ${text},
        spoiler: ${spoiler},
        reply_to: ${replyTo},
        is_system: false,
        sort_order: ${nextOrder},
        created_at: time::now()
      }
    `)
    .collect()
}

export async function reactHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId = idStr(str(data.messageId))
  const emoji = str(data.emoji)
  if (!messageId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const msgRec = new RecordId('hangout_message', messageId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${uRec} AND out = ${msgRec} AND emoji = ${emoji}
      LIMIT 1
    `)
    .collect()
  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted
        WHERE in = ${uRec} AND out = ${msgRec} AND emoji = ${emoji}
      `)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${uRec}->reacted->${msgRec} SET emoji = ${emoji}`)
      .collect()
  }
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pollId = idStr(str(data.pollId))
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) return

  const db = await getSession()
  const pollRec = new RecordId('hangout_poll', pollId)
  const [rows] = await db
    .query<[Array<{ options?: PollOption[] }>]>(surql`
      SELECT options FROM ${pollRec} LIMIT 1
    `)
    .collect()
  const rawOpts = rows?.[0]?.options
  if (!Array.isArray(rawOpts) || !rawOpts[optionIdx]) return

  const options = rawOpts.map((o, i) =>
    i === optionIdx ? { ...o, votes: Number(o.votes) + 1 } : { ...o }
  )
  await db
    .query(surql`UPDATE ${pollRec} SET options = ${options}`)
    .collect()
}

export async function voteHangoutQueue({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const queueId = str(data.queueId)
  if (!queueId) return

  const db = await getSession()
  const [rooms] = await db
    .query<[Array<{ id: RecordId; queue?: QueueItem[] }>]>(surql`
      SELECT id, queue FROM hangout_room
    `)
    .collect()
  for (const room of rooms ?? []) {
    if (!Array.isArray(room.queue)) continue
    const idx = room.queue.findIndex((q) => q.id === queueId)
    if (idx === -1) continue
    const next = room.queue.map((q, i) =>
      i === idx ? { ...q, votes: Number(q.votes) + 1 } : q
    )
    await db
      .query(surql`UPDATE ${room.id} SET queue = ${next}`)
      .collect()
    return
  }
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const queueId = str(data.queueId)
  if (!roomId || !queueId) return

  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)
  const [rows] = await db
    .query<[Array<{ queue?: QueueItem[] }>]>(surql`
      SELECT queue FROM ${roomRec} LIMIT 1
    `)
    .collect()
  const queue = Array.isArray(rows?.[0]?.queue) ? rows[0].queue : []
  const item = queue.find((q) => q.id === queueId)
  if (!item) return
  const remaining = queue.filter((q) => q.id !== queueId)
  await db
    .query(surql`
      UPDATE ${roomRec}
      SET yt_id = ${item.ytId},
          now_playing = ${item.title},
          thumb = ${item.thumb},
          elapsed_sec = 0,
          intermission = false,
          started_at = time::now(),
          queue = ${remaining}
    `)
    .collect()
}
