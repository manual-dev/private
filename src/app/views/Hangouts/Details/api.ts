import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface DetailsMember {
  id: string
  name: string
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

interface MomentItem {
  id: string
  atSec: number
  label: string
  authorId: string
  shared: boolean
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function parseYouTubeId(raw: string): string {
  const trimmed = raw.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed
  try {
    const u = new URL(trimmed)
    const v = u.searchParams.get('v')
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v
    const seg = u.pathname.split('/').filter(Boolean).pop() ?? ''
    if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg
  } catch {
    // ignore malformed URL
  }
  return 'jfKfPfyJRdk'
}

export async function getDetailsMembersMap(): Promise<
  Record<string, DetailsMember>
> {
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; name: string }>]>(surql`
      SELECT id, name FROM user
    `)
    .collect()
  const out: Record<string, DetailsMember> = {}
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    out[id] = { id, name: row.name }
  }
  return out
}

export async function addHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const url = str(data.url)
  if (!roomId || !url) return

  const ytId = parseYouTubeId(url)
  const title =
    str(data.title).slice(0, 120) || `Queued stream (${ytId})`
  const item: QueueItem = {
    id: `q-${Date.now()}`,
    title,
    ytId,
    by: user.name,
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=480&q=70',
    votes: 1
  }

  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)
  const [rows] = await db
    .query<[Array<{ queue?: QueueItem[] }>]>(surql`
      SELECT queue FROM ${roomRec} LIMIT 1
    `)
    .collect()
  const queue = Array.isArray(rows?.[0]?.queue)
    ? [...rows[0].queue, item]
    : [item]
  await db
    .query(surql`UPDATE ${roomRec} SET queue = ${queue}`)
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

export async function addHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const label = str(data.label).slice(0, 180)
  if (!roomId || !label) return

  const atSec = Math.max(0, Number(data.atSec ?? 0) || 0)
  const moment: MomentItem = {
    id: `mo-${Date.now()}`,
    atSec,
    label,
    authorId: user.id,
    shared: true
  }
  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)
  const [rows] = await db
    .query<[Array<{ moments?: MomentItem[] }>]>(surql`
      SELECT moments FROM ${roomRec} LIMIT 1
    `)
    .collect()
  const moments = Array.isArray(rows?.[0]?.moments)
    ? [...rows[0].moments, moment]
    : [moment]
  await db
    .query(surql`UPDATE ${roomRec} SET moments = ${moments}`)
    .collect()
}

export async function deleteHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const momentId = str(data.momentId)
  if (!momentId) return

  const db = await getSession()
  const [rooms] = await db
    .query<[Array<{ id: RecordId; moments?: MomentItem[] }>]>(surql`
      SELECT id, moments FROM hangout_room
    `)
    .collect()
  for (const room of rooms ?? []) {
    if (!Array.isArray(room.moments)) continue
    if (!room.moments.some((m) => m.id === momentId)) continue
    const next = room.moments.filter((m) => m.id !== momentId)
    await db
      .query(surql`UPDATE ${room.id} SET moments = ${next}`)
      .collect()
    return
  }
}
