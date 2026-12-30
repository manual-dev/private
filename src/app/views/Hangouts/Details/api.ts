import { asRoot, rawId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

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
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed
  }
  try {
    const u = new URL(trimmed)
    const v = u.searchParams.get('v')
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
      return v
    }
    const seg = u.pathname.split('/').filter(Boolean).pop() ?? ''
    if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) {
      return seg
    }
  } catch {
    // ignore malformed URL
  }
  return 'jfKfPfyJRdk'
}

export async function getDetailsMembersMap(): Promise<
  Record<string, DetailsMember>
> {
  const [rows, err] = await surql<DetailsMember>`
    SELECT id, name FROM user
  `
  if (err) {
    throw err
  }
  const out: Record<string, DetailsMember> = {}
  for (const row of rows) {
    const id = rawId(row.id)
    out[id] = { id, name: row.name }
  }
  return out
}

export async function addHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const url = str(data.url)
  if (!roomId || !url) {
    return
  }

  const ytId = parseYouTubeId(url)
  const title =
    str(data.title).slice(0, 120) || `Queued stream (${ytId})`
  const item: QueueItem = {
    id: `q-${Date.now()}`,
    title,
    ytId,
    by: 'Nina Alvarez',
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=480&q=70',
    votes: 1
  }

  await asRoot(async () => {
    const [row] = await surqlOne<{ queue?: QueueItem[] }>`
      SELECT queue FROM type::record('hangout_room', ${roomId})
    `
    const queue = Array.isArray(row?.queue) ? [...row.queue, item] : [item]
    await surql`
      UPDATE type::record('hangout_room', ${roomId}) SET queue = ${queue}
    `
  })
}

export async function voteHangoutQueue({
  data
}: ActionContext): Promise<void> {
  const queueId = str(data.queueId)
  if (!queueId) {
    return
  }

  await asRoot(async () => {
    const [rooms] = await surql<{ id: string; queue?: QueueItem[] }>`
      SELECT id, queue FROM hangout_room
    `
    for (const room of rooms ?? []) {
      if (!Array.isArray(room.queue)) {
        continue
      }
      const idx = room.queue.findIndex((q) => q.id === queueId)
      if (idx === -1) {
        continue
      }
      const next = room.queue.map((q, i) =>
        i === idx ? { ...q, votes: Number(q.votes) + 1 } : q
      )
      await surql`
        UPDATE type::record('hangout_room', ${rawId(room.id)}) SET queue = ${next}
      `
      return
    }
  })
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const queueId = str(data.queueId)
  if (!roomId || !queueId) {
    return
  }
  await asRoot(async () => {
    const [row] = await surqlOne<{ queue?: QueueItem[] }>`
      SELECT queue FROM type::record('hangout_room', ${roomId})
    `
    const queue = Array.isArray(row?.queue) ? row.queue : []
    const item = queue.find((q) => q.id === queueId)
    if (!item) {
      return
    }
    const remaining = queue.filter((q) => q.id !== queueId)
    await surql`
      UPDATE type::record('hangout_room', ${roomId})
      SET yt_id = ${item.ytId},
          now_playing = ${item.title},
          thumb = ${item.thumb},
          elapsed_sec = 0,
          intermission = false,
          started_label = 'Just started',
          queue = ${remaining}
    `
  })
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const pollId = str(data.pollId)
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) {
    return
  }

  await asRoot(async () => {
    const [row, err] = await surqlOne<{ options?: PollOption[] }>`
      SELECT options FROM type::record('hangout_poll', ${pollId})
    `
    if (err || !row || !Array.isArray(row.options)) {
      return
    }
    const options = row.options.map((o) => ({ ...o }))
    if (!options[optionIdx]) {
      return
    }
    options[optionIdx] = {
      ...options[optionIdx],
      votes: Number(options[optionIdx].votes) + 1
    }
    await surql`
      UPDATE type::record('hangout_poll', ${pollId}) SET options = ${options}
    `
  })
}

export async function addHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const label = str(data.label).slice(0, 180)
  if (!roomId || !label) {
    return
  }

  const atSec = Math.max(0, Number(data.atSec ?? 0) || 0)
  const moment: MomentItem = {
    id: `mo-${Date.now()}`,
    atSec,
    label,
    authorId: CURRENT_USER_ID,
    shared: true
  }
  await asRoot(async () => {
    const [row] = await surqlOne<{ moments?: MomentItem[] }>`
      SELECT moments FROM type::record('hangout_room', ${roomId})
    `
    const moments = Array.isArray(row?.moments)
      ? [...row.moments, moment]
      : [moment]
    await surql`
      UPDATE type::record('hangout_room', ${roomId}) SET moments = ${moments}
    `
  })
}

export async function deleteHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const momentId = str(data.momentId)
  if (!momentId) {
    return
  }
  await asRoot(async () => {
    const [rooms] = await surql<{ id: string; moments?: MomentItem[] }>`
      SELECT id, moments FROM hangout_room
    `
    for (const room of rooms ?? []) {
      if (!Array.isArray(room.moments)) {
        continue
      }
      if (!room.moments.some((m) => m.id === momentId)) {
        continue
      }
      const next = room.moments.filter((m) => m.id !== momentId)
      await surql`
        UPDATE type::record('hangout_room', ${rawId(room.id)}) SET moments = ${next}
      `
      return
    }
  })
}
