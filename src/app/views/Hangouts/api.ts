import { sql } from '#database'
import type { ActionContext } from '../../../framework/jsx.ts'
import { CURRENT_USER_ID } from './constants.ts'
import type { PollOption, RoomVibe } from './types.ts'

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

export async function postHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const text = str(data.text).slice(0, 500)
  if (!roomId || !text) return

  const spoiler = data.spoiler === 'true' || data.spoiler === 'on' ? 1 : 0
  const replyTo = str(data.replyTo) || null
  const now = new Date()
  const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const id = `msg-${Date.now()}`

  const [maxRows] = await sql<{ m: number | null }>`
    SELECT MAX(sort_order) AS m FROM hangouts_messages WHERE room_id = ${roomId}
  `
  const nextOrder = Number(maxRows[0]?.m ?? 0) + 1

  await sql`
    INSERT INTO hangouts_messages (id, room_id, author_id, time_label, text, spoiler, reply_to, reactions_json, is_system, sort_order)
    VALUES (${id}, ${roomId}, ${CURRENT_USER_ID}, ${timeLabel}, ${text}, ${spoiler}, ${replyTo}, '{}', 0, ${nextOrder})
  `
}

export async function reactHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const messageId = str(data.messageId)
  const emoji = str(data.emoji)
  if (!messageId || !emoji) return

  const [rows, err] = await sql<{ reactions_json: string }>`
    SELECT reactions_json FROM hangouts_messages WHERE id = ${messageId} LIMIT 1
  `
  if (err || !rows[0]) return

  let reactions: Record<string, number> = {}
  try {
    reactions = JSON.parse(rows[0].reactions_json) as Record<string, number>
  } catch {
    reactions = {}
  }

  reactions[emoji] = Number(reactions[emoji] ?? 0) + 1
  await sql`
    UPDATE hangouts_messages SET reactions_json = ${JSON.stringify(reactions)} WHERE id = ${messageId}
  `
}

export async function addHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const url = str(data.url)
  if (!roomId || !url) return

  const ytId = parseYouTubeId(url)
  const title = str(data.title).slice(0, 120) || `Queued stream (${ytId})`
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
  if (!queueId) return

  await sql`UPDATE hangouts_queue SET votes = votes + 1 WHERE id = ${queueId}`
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const pollId = str(data.pollId)
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) return

  const [rows, err] = await sql<{ options_json: string }>`
    SELECT options_json FROM hangouts_polls WHERE id = ${pollId} LIMIT 1
  `
  if (err || !rows[0]) return

  let options: PollOption[] = []
  try {
    options = JSON.parse(rows[0].options_json) as PollOption[]
  } catch {
    return
  }

  if (!options[optionIdx]) return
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
  if (!roomId || !label) return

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
  if (!momentId) return
  await sql`DELETE FROM hangouts_moments WHERE id = ${momentId}`
}

export async function toggleSavedHangoutRoom({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) return
  const [rows] = await sql<{ room_id: string }>`
    SELECT room_id FROM hangouts_saved WHERE room_id = ${roomId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM hangouts_saved WHERE room_id = ${roomId}`
    return
  }
  await sql`INSERT INTO hangouts_saved (room_id) VALUES (${roomId})`
}

export async function createHangoutRoom({
  data
}: ActionContext): Promise<void> {
  const name = str(data.name).slice(0, 100)
  if (!name) return

  const rawVibe = str(data.vibe)
  const vibe: RoomVibe =
    rawVibe === 'Live' ||
    rawVibe === 'Music' ||
    rawVibe === 'Cinema' ||
    rawVibe === 'Nature'
      ? rawVibe
      : 'Music'
  const ytId = parseYouTubeId(str(data.ytUrl))
  const desc = str(data.desc).slice(0, 400) || 'A shared listening and watch room.'
  const slowMode = Math.max(0, Number(data.slowMode ?? 0) || 0)
  const id = `rm-${Date.now()}`

  await sql`
    INSERT INTO hangouts_rooms (
      id, name, vibe, status, host_id, yt_id, nocookie, thumb, now_playing,
      duration_sec, elapsed_sec, started_label, desc, pinned, intermission,
      intermission_note, slow_mode, emoji_only, viewers_json, quiet_count, topics_json, sort_order
    ) VALUES (
      ${id}, ${name}, ${vibe}, 'live', ${CURRENT_USER_ID}, ${ytId}, 1,
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
      'Live Stream', 3600, 0, 'Just started', ${desc}, 'Welcome in!', 0,
      'Back shortly.', ${slowMode}, 0, '["nina"]', 1, '[]', 99
    )
  `
}

export async function createHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const question = str(data.question).slice(0, 160)
  const rawOptions = str(data.options)
  if (!roomId || !question || !rawOptions) return

  const options: PollOption[] = rawOptions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((label) => ({ label, votes: 0 }))
  if (options.length < 2) return

  const id = `pl-${Date.now()}`
  await sql`
    INSERT INTO hangouts_polls (id, room_id, question, options_json, created_at)
    VALUES (${id}, ${roomId}, ${question}, ${JSON.stringify(options)}, ${Date.now()})
  `
}
