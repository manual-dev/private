import { sql } from '#database'

export type HangoutsVibe = 'Live' | 'Music' | 'Cinema' | 'Nature'
export type HangoutsMood =
  'Listening' | 'Deep work' | 'Tea break' | 'Watching'

export interface HangoutMember {
  id: string
  name: string
  handle: string
  role: string
  mood: HangoutsMood
  bio: string
  avatar: string
  illus: boolean
}

export interface HangoutRoom {
  id: string
  name: string
  vibe: HangoutsVibe
  status: 'live' | 'replay'
  hostId: string
  ytId: string
  nocookie: boolean
  thumb: string
  nowPlaying: string
  durationSec: number
  elapsedSec: number
  startedLabel: string
  desc: string
  pinned: string
  intermission: boolean
  intermissionNote: string
  slowMode: number
  emojiOnly: boolean
  viewers: string[]
  quietCount: number
  topics: string[]
  queue: Array<{
    id: string
    title: string
    ytId: string
    by: string
    duration: string
    thumb: string
    votes: number
  }>
  polls: Array<{
    id: string
    question: string
    options: Array<{ label: string; votes: number }>
  }>
  moments: Array<{
    id: string
    atSec: number
    label: string
    authorId: string
    shared: boolean
  }>
  messages: Array<{
    id: string
    authorId?: string
    time: string
    text: string
    spoiler: boolean
    replyTo: string | null
    reactions: Record<string, number>
    system: boolean
  }>
}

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
  vibe: HangoutsVibe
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

export async function getHangoutsMembersMap(): Promise<
  Record<string, HangoutMember>
> {
  const [rows, err] = await sql<MemberRow>`SELECT * FROM users`
  if (err) {
    throw err
  }
  const out: Record<string, HangoutMember> = {}
  for (const row of rows) {
    out[row.id] = {
      id: row.id,
      name: row.name,
      handle: row.handle,
      role: row.role,
      mood: row.mood as HangoutsMood,
      bio: row.bio,
      avatar: row.avatar,
      illus: row.illus === 1
    }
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

export async function listHangoutRooms(): Promise<HangoutRoom[]> {
  const [rows, err] = await sql<RoomRow>`
    SELECT * FROM hangouts_rooms ORDER BY sort_order ASC, id ASC
  `
  if (err) {
    throw err
  }
  if (rows.length === 0) {
    return []
  }
  const [queueRows, pollRows, momentRows, msgRows] =
    await Promise.all([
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

  const queueByRoom = new Map<string, HangoutRoom['queue']>()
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

  const pollsByRoom = new Map<string, HangoutRoom['polls']>()
  for (const p of pollRows[0]) {
    const list = pollsByRoom.get(p.room_id) ?? []
    list.push({
      id: p.id,
      question: p.question,
      options: parseJson<Array<{ label: string; votes: number }>>(
        p.options_json,
        []
      )
    })
    pollsByRoom.set(p.room_id, list)
  }

  const momentsByRoom = new Map<string, HangoutRoom['moments']>()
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

  const msgsByRoom = new Map<string, HangoutRoom['messages']>()
  for (const m of msgRows[0]) {
    const list = msgsByRoom.get(m.room_id) ?? []
    list.push({
      id: m.id,
      authorId: m.author_id ?? undefined,
      time: m.time_label,
      text: m.text,
      spoiler: m.spoiler === 1,
      replyTo: m.reply_to,
      reactions: parseJson<Record<string, number>>(
        m.reactions_json,
        {}
      ),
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
