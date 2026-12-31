import { RecordId, and, getOrm, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { UserSummary } from '#db'
import type { ActionContext } from '../../../../framework/jsx.ts'

export type DetailsMember = Pick<UserSummary, 'id' | 'name'>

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
  const db = await getOrm()
  const rows = await db
    .select('user')
    .return((u) => ({ id: u.id, name: u.name }))
  const out: Record<string, DetailsMember> = {}
  for (const row of rows) {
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

  const db = await getOrm()
  await db.create('hangout_queue_item').set({
    room: new RecordId('hangout_room', roomId),
    author: new RecordId('user', user.id),
    title,
    yt_id: ytId,
    duration_sec: 180,
    votes: 0,
    status: 'queued',
    created_at: new Date()
  })
}

export async function voteHangoutQueue({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const queueId = idStr(str(data.queueId))
  if (!queueId) return

  await toggleUserEdge(
    'voted',
    user.id,
    new RecordId('hangout_queue_item', queueId)
  )
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const queueId = idStr(str(data.queueId))
  if (!roomId || !queueId) return

  const db = await getOrm()
  const roomRec = new RecordId('hangout_room', roomId)
  const qRec = new RecordId('hangout_queue_item', queueId)
  const [item] = await db
    .select(qRec)
    .where((q) => q.room.eq(roomRec))
    .return((q) => ({ title: q.title, yt_id: q.yt_id }))
  if (!item) return

  await db.update(roomRec).set({
    yt_id: item.yt_id || 'jfKfPfyJRdk',
    now_playing: item.title ?? 'Live Stream',
    elapsed_sec: 0,
    intermission: false,
    started_at: new Date()
  })
  await db.update(qRec).set({ status: 'playing' })
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pollId = idStr(str(data.pollId))
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) return

  const db = await getOrm()
  const pollRec = new RecordId('hangout_poll', pollId)
  const meRec = new RecordId('user', user.id)
  const [[poll], existing] = await db.batch(
    db.select(pollRec).return((p) => ({ options: p.options })),
    db
      .select('voted')
      .where((v) => and(v.in.eq(meRec), v.out.eq(pollRec as never)))
      .limit(1)
      .return((v) => ({ id: v.id }))
  )
  const opt = (
    poll?.options as Array<{ id?: string; label: string }> | undefined
  )?.[optionIdx]
  if (!opt) return
  const optionId = opt.id ?? String(optionIdx)

  if (existing.length > 0) {
    await db
      .update('voted')
      .where((v) => and(v.in.eq(meRec), v.out.eq(pollRec as never)))
      .set({ option_id: optionId })
  } else {
    await db
      .relate('voted', meRec, pollRec)
      .set({ option_id: optionId, created_at: new Date() })
  }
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
  const db = await getOrm()
  await db.create('hangout_moment').content({
    room: new RecordId('hangout_room', roomId),
    author: new RecordId('user', user.id),
    time_sec: atSec,
    note: label,
    created_at: new Date()
  })
}

export async function deleteHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const momentId = idStr(str(data.momentId))
  if (!momentId) return

  const db = await getOrm()
  await db.delete(new RecordId('hangout_moment', momentId))
}
