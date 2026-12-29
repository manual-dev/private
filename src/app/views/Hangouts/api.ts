import { sql } from '#database'

import { CURRENT_USER_ID } from './constants.ts'

import type { ActionContext } from '../../../framework/jsx.ts'
import type {
  ChatMessage,
  HangoutMember,
  HangoutRoom,
  PollOption,
  PresenceMood,
  QueueItem,
  RoomMoment,
  RoomPoll,
  RoomVibe
} from './types.ts'

interface MemberRow {
  id: string
  name: string
  handle: string
  role: string
  mood: string
  bio: string
  avatar: string
  illus: number
}

interface RoomRow {
  id: string
  name: string
  vibe: RoomVibe
  status: 'live' | 'replay'
  host_id: string
  yt_id: string
  nocookie: number
  thumb: string
  now_playing: string
  duration_sec: number
  elapsed_sec: number
  started_label: string
  desc: string
  pinned: string
  intermission: number
  intermission_note: string
  slow_mode: number
  emoji_only: number
  viewers_json: string
  quiet_count: number
  topics_json: string
}

interface QueueRow {
  id: string
  room_id: string
  title: string
  yt_id: string
  by_name: string
  duration: string
  thumb: string
  votes: number
}

interface PollRow {
  id: string
  room_id: string
  question: string
  options_json: string
}

interface MomentRow {
  id: string
  room_id: string
  at_sec: number
  label: string
  author_id: string
  shared: number
}

interface MessageRow {
  id: string
  room_id: string
  author_id: string | null
  time_label: string
  text: string
  spoiler: number
  reply_to: string | null
  reactions_json: string
  is_system: number
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function mapMember(row: MemberRow): HangoutMember {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role,
    mood: row.mood as PresenceMood,
    bio: row.bio,
    avatar: row.avatar,
    illus: row.illus === 1
  }
}

export async function getHangoutsMembersMap(): Promise<
  Record<string, HangoutMember>
> {
  const [rows, err] = await sql<MemberRow>`SELECT * FROM hangouts_members`
  if (err) {
    throw err
  }
  const out: Record<string, HangoutMember> = {}
  for (const row of rows) {
    out[row.id] = mapMember(row)
  }
  return out
}

export async function listSavedRoomIds(): Promise<string[]> {
  const [rows, err] = await sql<{ room_id: string }>`
    SELECT room_id FROM hangouts_saved
  `
  if (err) {
    throw err
  }
  return rows.map((r) => r.room_id)
}

async function hydrateRooms(rows: RoomRow[]): Promise<HangoutRoom[]> {
  if (rows.length === 0) {
    return []
  }
  const [queueRows, pollRows, momentRows, msgRows] = await Promise.all([
    sql<QueueRow>`SELECT id, room_id, title, yt_id, by_name, duration, thumb, votes FROM hangouts_queue ORDER BY votes DESC, created_at ASC`,
    sql<PollRow>`SELECT id, room_id, question, options_json FROM hangouts_polls ORDER BY created_at DESC`,
    sql<MomentRow>`SELECT id, room_id, at_sec, label, author_id, shared FROM hangouts_moments ORDER BY at_sec ASC`,
    sql<MessageRow>`SELECT id, room_id, author_id, time_label, text, spoiler, reply_to, reactions_json, is_system FROM hangouts_messages ORDER BY sort_order ASC`
  ])
  if (queueRows[1]) {
    throw queueRows[1]
  }
  if (pollRows[1]) {
    throw pollRows[1]
  }
  if (momentRows[1]) {
    throw momentRows[1]
  }
  if (msgRows[1]) {
    throw msgRows[1]
  }

  const queueByRoom = new Map<string, QueueItem[]>()
  for (const q of queueRows[0]) {
    const list = queueByRoom.get(q.room_id) ?? []
    list.push({
      id: q.id,
      title: q.title,
      ytId: q.yt_id,
      by: q.by_name,
      duration: q.duration,
      thumb: q.thumb,
      votes: Number(q.votes)
    })
    queueByRoom.set(q.room_id, list)
  }

  const pollsByRoom = new Map<string, RoomPoll[]>()
  for (const p of pollRows[0]) {
    const list = pollsByRoom.get(p.room_id) ?? []
    list.push({
      id: p.id,
      question: p.question,
      options: parseJson<PollOption[]>(p.options_json, [])
    })
    pollsByRoom.set(p.room_id, list)
  }

  const momentsByRoom = new Map<string, RoomMoment[]>()
  for (const m of momentRows[0]) {
    const list = momentsByRoom.get(m.room_id) ?? []
    list.push({
      id: m.id,
      atSec: Number(m.at_sec),
      label: m.label,
      authorId: m.author_id,
      shared: m.shared === 1
    })
    momentsByRoom.set(m.room_id, list)
  }

  const msgsByRoom = new Map<string, ChatMessage[]>()
  for (const m of msgRows[0]) {
    const list = msgsByRoom.get(m.room_id) ?? []
    list.push({
      id: m.id,
      authorId: m.author_id ?? undefined,
      time: m.time_label,
      text: m.text,
      spoiler: m.spoiler === 1,
      replyTo: m.reply_to,
      reactions: parseJson<Record<string, number>>(m.reactions_json, {}),
      system: m.is_system === 1
    })
    msgsByRoom.set(m.room_id, list)
  }

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    vibe: row.vibe,
    status: row.status,
    hostId: row.host_id,
    ytId: row.yt_id,
    nocookie: row.nocookie === 1,
    thumb: row.thumb,
    nowPlaying: row.now_playing,
    durationSec: Number(row.duration_sec),
    elapsedSec: Number(row.elapsed_sec),
    startedLabel: row.started_label,
    desc: row.desc,
    pinned: row.pinned,
    intermission: row.intermission === 1,
    intermissionNote: row.intermission_note,
    slowMode: Number(row.slow_mode),
    emojiOnly: row.emoji_only === 1,
    viewers: parseJson<string[]>(row.viewers_json, []),
    quietCount: Number(row.quiet_count),
    topics: parseJson<string[]>(row.topics_json, []),
    queue: queueByRoom.get(row.id) ?? [],
    polls: pollsByRoom.get(row.id) ?? [],
    moments: momentsByRoom.get(row.id) ?? [],
    messages: msgsByRoom.get(row.id) ?? []
  }))
}

export async function listHangoutRooms(): Promise<HangoutRoom[]> {
  const [rows, err] = await sql<RoomRow>`
    SELECT * FROM hangouts_rooms ORDER BY sort_order ASC, id ASC
  `
  if (err) {
    throw err
  }
  return hydrateRooms(rows)
}

export async function getHangoutRoomById(
  id: string
): Promise<HangoutRoom | null> {
  const [rows, err] = await sql<RoomRow>`
    SELECT * FROM hangouts_rooms WHERE id = ${id} LIMIT 1
  `
  if (err) {
    throw err
  }
  if (!rows[0]) {
    return null
  }
  const hydrated = await hydrateRooms(rows)
  return hydrated[0] ?? null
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
}: ActionContext): Promise<Response | void> {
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

  return new Response(null, {
    status: 303,
    headers: { Location: `/hangouts/${encodeURIComponent(id)}` }
  })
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

export async function updateHangoutStream({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const rawUrl = str(data.ytUrl)
  if (!roomId || !rawUrl) {
    return
  }

  const ytId = parseYouTubeId(rawUrl)
  const note = str(data.intermissionNote).slice(0, 200)
  const nocookie =
    data.nocookie === 'on' || data.nocookie === 'true' || data.nocookie === '1'
      ? 1
      : 0

  await sql`
    UPDATE hangouts_rooms
    SET yt_id = ${ytId},
        nocookie = ${nocookie},
        intermission_note = ${note || 'Back shortly.'},
        elapsed_sec = 0,
        started_label = 'Updated just now'
    WHERE id = ${roomId}
  `
}

export async function toggleHangoutIntermission({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`
    UPDATE hangouts_rooms
    SET intermission = CASE WHEN intermission = 1 THEN 0 ELSE 1 END
    WHERE id = ${roomId}
  `
}

export async function toggleHangoutEmojiOnly({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`
    UPDATE hangouts_rooms
    SET emoji_only = CASE WHEN emoji_only = 1 THEN 0 ELSE 1 END
    WHERE id = ${roomId}
  `
}

export async function setHangoutSlowMode({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  const slowMode = Math.max(0, Math.min(60, Number(data.slowMode ?? 0) || 0))
  await sql`
    UPDATE hangouts_rooms SET slow_mode = ${slowMode} WHERE id = ${roomId}
  `
}

export async function clearHangoutChat({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`DELETE FROM hangouts_messages WHERE room_id = ${roomId}`
}

export async function dismissHangoutPin({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`UPDATE hangouts_rooms SET pinned = '' WHERE id = ${roomId}`
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const queueId = str(data.queueId)
  if (!roomId || !queueId) {
    return
  }
  const [rows] = await sql<{ title: string; yt_id: string; thumb: string }>`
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

export async function updateHangoutMood({
  data
}: ActionContext): Promise<void> {
  const mood = str(data.mood).slice(0, 40)
  if (!mood) {
    return
  }
  await sql`
    UPDATE hangouts_members SET mood = ${mood} WHERE id = ${CURRENT_USER_ID}
  `
}
