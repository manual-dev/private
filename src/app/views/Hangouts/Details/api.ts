import { sql } from '#database'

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
  const [rows, err] = await sql<DetailsMember>`
    SELECT id, name FROM users
  `
  if (err) {
    throw err
  }
  const out: Record<string, DetailsMember> = {}
  for (const row of rows) {
    out[row.id] = row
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
  const id = `q-${Date.now()}`

  await sql`
    INSERT INTO hangouts_queue (id, room_id, title, yt_id, by_name, duration, thumb, votes, created_at)
    VALUES (${id}, ${roomId}, ${title}, ${ytId}, 'Nina Alvarez', 'Live',
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=480&q=70',
      1, ${Date.now()})
  `
}

export async function voteHangoutQueue({
  data
}: ActionContext): Promise<void> {
  const queueId = str(data.queueId)
  if (!queueId) {
    return
  }

  await sql`UPDATE hangouts_queue SET votes = votes + 1 WHERE id = ${queueId}`
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const queueId = str(data.queueId)
  if (!roomId || !queueId) {
    return
  }
  const [rows] = await sql<{
    title: string
    yt_id: string
    thumb: string
  }>`
    SELECT title, yt_id, thumb FROM hangouts_queue WHERE id = ${queueId} AND room_id = ${roomId} LIMIT 1
  `
  const item = rows?.[0]
  if (!item) {
    return
  }
  await sql`
    UPDATE hangouts_rooms
    SET yt_id = ${item.yt_id},
        now_playing = ${item.title},
        thumb = ${item.thumb},
        elapsed_sec = 0,
        intermission = 0,
        started_label = 'Just started'
    WHERE id = ${roomId}
  `
  await sql`DELETE FROM hangouts_queue WHERE id = ${queueId}`
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const pollId = str(data.pollId)
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) {
    return
  }

  const [rows, err] = await sql<{ options_json: string }>`
    SELECT options_json FROM hangouts_polls WHERE id = ${pollId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  let options: PollOption[] = []
  try {
    options = JSON.parse(rows[0].options_json) as PollOption[]
  } catch {
    return
  }

  if (!options[optionIdx]) {
    return
  }
  options[optionIdx] = {
    ...options[optionIdx],
    votes: Number(options[optionIdx].votes) + 1
  }

  await sql`
    UPDATE hangouts_polls SET options_json = ${JSON.stringify(options)} WHERE id = ${pollId}
  `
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
  const id = `mo-${Date.now()}`
  await sql`
    INSERT INTO hangouts_moments (id, room_id, at_sec, label, author_id, shared)
    VALUES (${id}, ${roomId}, ${atSec}, ${label}, ${CURRENT_USER_ID}, 1)
  `
}

export async function deleteHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const momentId = str(data.momentId)
  if (!momentId) {
    return
  }
  await sql`DELETE FROM hangouts_moments WHERE id = ${momentId}`
}
