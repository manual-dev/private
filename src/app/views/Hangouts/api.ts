import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../lib/auth.ts'
import { formatClock, formatRelativeTime } from '../../lib/format.ts'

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
    options: Array<{ id?: string; label: string; votes: number }>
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
  id: RecordId
  name: string
  handle?: string
  role?: string
  mood?: string
  bio?: string
  avatar?: string
  illustrated?: boolean
}

interface QueueRow {
  id: RecordId
  room?: RecordId
  title?: string
  yt_id?: string | null
  author_name?: string
  duration_sec?: number
  votes?: number
}

interface MomentRow {
  id: RecordId
  room?: RecordId
  author?: RecordId
  time_sec?: number
  note?: string
}

interface RoomRow {
  id: RecordId
  name: string
  vibe?: HangoutsVibe
  status?: 'live' | 'replay'
  host?: RecordId
  yt_id?: string
  nocookie?: boolean
  thumb?: string
  now_playing?: string
  duration_sec?: number
  elapsed_sec?: number
  started_at?: string
  description?: string
  pinned?: string
  intermission?: boolean
  intermission_note?: string
  slow_mode?: number
  emoji_only?: boolean
  viewer_ids?: RecordId[]
  quiet_count?: number
  topics?: string[]
}

interface PollRow {
  id: RecordId
  room?: RecordId
  question?: string
  options?: Array<{ id?: string; label: string; votes: number }>
}

interface MessageRow {
  id: RecordId
  room?: RecordId
  author?: RecordId | null
  body?: string
  spoiler?: boolean
  reply_to?: RecordId | string | null
  is_system?: boolean
  created_at?: string
}

const DEFAULT_THUMB =
  'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80'

function formatDur(sec: number | undefined): string {
  if (!sec || sec <= 0) return 'Live'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function mapMembers(rows: MemberRow[]): Record<string, HangoutMember> {
  const out: Record<string, HangoutMember> = {}
  for (const row of rows) {
    const id = idStr(row.id)
    out[id] = {
      id,
      name: row.name,
      handle: row.handle ?? id,
      role: row.role ?? 'Member',
      mood: (row.mood ?? 'Listening') as HangoutsMood,
      bio: row.bio ?? '',
      avatar: row.avatar ?? '',
      illus: Boolean(row.illustrated)
    }
  }
  return out
}

function mapRooms(
  rows: RoomRow[],
  polls: PollRow[],
  msgs: MessageRow[],
  queueRows: QueueRow[],
  momentRows: MomentRow[],
  reactEdges: Array<{ out: RecordId; emoji?: string }>
): HangoutRoom[] {
  const reactsByMsg = new Map<string, Record<string, number>>()
  for (const edge of reactEdges) {
    const msgId = idStr(edge.out)
    const emoji = edge.emoji
    if (!msgId || !emoji) continue
    const rec = reactsByMsg.get(msgId) ?? {}
    rec[emoji] = (rec[emoji] ?? 0) + 1
    reactsByMsg.set(msgId, rec)
  }

  const pollsByRoom = new Map<string, HangoutRoom['polls']>()
  for (const p of polls) {
    const roomId = p.room ? idStr(p.room) : ''
    if (!roomId) continue
    const list = pollsByRoom.get(roomId) ?? []
    list.push({
      id: idStr(p.id),
      question: p.question ?? '',
      options: Array.isArray(p.options) ? p.options : []
    })
    pollsByRoom.set(roomId, list)
  }

  const queueByRoom = new Map<string, HangoutRoom['queue']>()
  for (const q of queueRows) {
    const roomId = q.room ? idStr(q.room) : ''
    if (!roomId) continue
    const list = queueByRoom.get(roomId) ?? []
    list.push({
      id: idStr(q.id),
      title: q.title ?? 'Queued track',
      ytId: q.yt_id || 'jfKfPfyJRdk',
      by: q.author_name ?? 'Member',
      duration: formatDur(q.duration_sec),
      thumb: DEFAULT_THUMB,
      votes: Number(q.votes ?? 0)
    })
    queueByRoom.set(roomId, list)
  }

  const momentsByRoom = new Map<string, HangoutRoom['moments']>()
  for (const mo of momentRows) {
    const roomId = mo.room ? idStr(mo.room) : ''
    if (!roomId) continue
    const list = momentsByRoom.get(roomId) ?? []
    list.push({
      id: idStr(mo.id),
      atSec: Number(mo.time_sec ?? 0),
      label: mo.note ?? '',
      authorId: mo.author ? idStr(mo.author) : '',
      shared: true
    })
    momentsByRoom.set(roomId, list)
  }

  const msgsByRoom = new Map<string, HangoutRoom['messages']>()
  for (const m of msgs) {
    const roomId = m.room ? idStr(m.room) : ''
    const msgId = idStr(m.id)
    if (!roomId) continue
    const list = msgsByRoom.get(roomId) ?? []
    list.push({
      id: msgId,
      authorId: m.author ? idStr(m.author) : undefined,
      time: formatClock(m.created_at) || 'Just now',
      text: m.body ?? '',
      spoiler: Boolean(m.spoiler),
      replyTo: m.reply_to ? idStr(m.reply_to) : null,
      reactions: reactsByMsg.get(msgId) ?? {},
      system: Boolean(m.is_system)
    })
    msgsByRoom.set(roomId, list)
  }

  return rows.map((row) => {
    const id = idStr(row.id)
    return {
      id,
      name: row.name,
      vibe: row.vibe ?? 'Music',
      status: row.status ?? 'live',
      hostId: row.host ? idStr(row.host) : '',
      ytId: row.yt_id || 'jfKfPfyJRdk',
      nocookie: row.nocookie ?? true,
      thumb: row.thumb || DEFAULT_THUMB,
      nowPlaying: row.now_playing || 'Live Stream',
      durationSec: Number(row.duration_sec ?? 3600),
      elapsedSec: Number(row.elapsed_sec ?? 0),
      startedLabel:
        row.status === 'replay'
          ? formatRelativeTime(row.started_at)
          : 'Live now',
      desc: row.description ?? '',
      pinned: row.pinned ?? '',
      intermission: Boolean(row.intermission),
      intermissionNote: row.intermission_note || 'Back shortly.',
      slowMode: Number(row.slow_mode ?? 0),
      emojiOnly: Boolean(row.emoji_only),
      viewers: Array.isArray(row.viewer_ids)
        ? row.viewer_ids.map((v) => idStr(v)).filter(Boolean)
        : [],
      quietCount: Number(row.quiet_count ?? 0),
      topics: Array.isArray(row.topics) ? row.topics : [],
      queue: queueByRoom.get(id) ?? [],
      polls: pollsByRoom.get(id) ?? [],
      moments: momentsByRoom.get(id) ?? [],
      messages: msgsByRoom.get(id) ?? []
    }
  })
}

export async function loadHangoutsPageData(): Promise<{
  allRooms: HangoutRoom[]
  members: Record<string, HangoutMember>
  savedIds: string[]
}> {
  const user = await getCurrentUser()
  const db = await getSession()

  const [rooms, polls, msgs, queueRows, momentRows, members, saved] = await db
    .query<
      [
        RoomRow[],
        PollRow[],
        MessageRow[],
        QueueRow[],
        MomentRow[],
        MemberRow[],
        Array<{ out: RecordId }>
      ]
    >(surql`
      SELECT
        id, name, vibe, status, host, yt_id, nocookie, thumb, now_playing,
        duration_sec, elapsed_sec, started_at, description, pinned,
        intermission, intermission_note, slow_mode, emoji_only,
        quiet_count, topics, <-joined_room<-user AS viewer_ids
      FROM hangout_room
      ORDER BY sort_order ASC, id ASC;
      SELECT id, room, question, options FROM hangout_poll ORDER BY created_at DESC;
      SELECT id, room, author, body, spoiler, reply_to, is_system, created_at
        FROM hangout_message ORDER BY sort_order ASC, created_at ASC;
      SELECT id, room, title, yt_id, author.name AS author_name, duration_sec, votes
        FROM hangout_queue_item WHERE status = 'queued' ORDER BY votes DESC, created_at ASC;
      SELECT id, room, author, time_sec, note FROM hangout_moment ORDER BY time_sec ASC, created_at ASC;
      SELECT id, name, handle, role, mood, bio, avatar, illustrated FROM user;
      SELECT out FROM subscribes WHERE in = $auth.id AND record::tb(out) = 'hangout_room';
    `)
    .collect()

  const msgIds = (msgs ?? []).map((m) => m.id)
  let reacts: Array<{ out: RecordId; emoji?: string }> = []
  if (msgIds.length > 0) {
    const [r] = await db
      .query<[Array<{ out: RecordId; emoji?: string }>]>(surql`
        SELECT out, emoji FROM reacted WHERE out IN ${msgIds}
      `)
      .collect()
    reacts = r ?? []
  }

  return {
    allRooms:
      rooms && rooms.length > 0
        ? mapRooms(
            rooms,
            polls ?? [],
            msgs ?? [],
            queueRows ?? [],
            momentRows ?? [],
            reacts
          )
        : [],
    members: mapMembers(members ?? []),
    savedIds: user ? (saved ?? []).map((r) => idStr(r.out)) : []
  }
}

export async function getHangoutsMembersMap(): Promise<
  Record<string, HangoutMember>
> {
  const db = await getSession()
  const [rows] = await db
    .query<[MemberRow[]]>(surql`
      SELECT id, name, handle, role, mood, bio, avatar, illustrated FROM user
    `)
    .collect()
  return mapMembers(rows ?? [])
}

export async function listSavedRoomIds(): Promise<string[]> {
  const user = await getCurrentUser()
  if (!user) return []
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId }>]>(surql`
      SELECT out FROM subscribes
      WHERE in = ${new RecordId('user', user.id)} AND record::tb(out) = 'hangout_room'
    `)
    .collect()
  return (rows ?? []).map((r) => idStr(r.out))
}

export async function listHangoutRooms(): Promise<HangoutRoom[]> {
  const db = await getSession()
  const [rows, polls, msgs, queueRows, momentRows] = await db
    .query<[RoomRow[], PollRow[], MessageRow[], QueueRow[], MomentRow[]]>(
      surql`
        SELECT
          id, name, vibe, status, host, yt_id, nocookie, thumb, now_playing,
          duration_sec, elapsed_sec, started_at, description, pinned,
          intermission, intermission_note, slow_mode, emoji_only,
          quiet_count, topics, <-joined_room<-user AS viewer_ids
        FROM hangout_room
        ORDER BY sort_order ASC, id ASC;
        SELECT id, room, question, options FROM hangout_poll ORDER BY created_at DESC;
        SELECT id, room, author, body, spoiler, reply_to, is_system, created_at
          FROM hangout_message ORDER BY sort_order ASC, created_at ASC;
        SELECT id, room, title, yt_id, author.name AS author_name, duration_sec, votes
          FROM hangout_queue_item WHERE status = 'queued' ORDER BY votes DESC, created_at ASC;
        SELECT id, room, author, time_sec, note FROM hangout_moment ORDER BY time_sec ASC, created_at ASC;
      `
    )
    .collect()
  if (!rows || rows.length === 0) return []
  const msgIds = (msgs ?? []).map((m) => m.id)
  let reacts: Array<{ out: RecordId; emoji?: string }> = []
  if (msgIds.length > 0) {
    const [r] = await db
      .query<[Array<{ out: RecordId; emoji?: string }>]>(surql`
        SELECT out, emoji FROM reacted WHERE out IN ${msgIds}
      `)
      .collect()
    reacts = r ?? []
  }
  return mapRooms(rows, polls ?? [], msgs ?? [], queueRows ?? [], momentRows ?? [], reacts)
}
