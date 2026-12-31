import { getSession, surql } from '#database'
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

interface RoomProjected {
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
  startedAt?: string | Date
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
    ytId?: string | null
    by?: string
    durationSec?: number
    votes?: number
  }>
  polls: HangoutRoom['polls']
  moments: Array<{
    id: string
    atSec: number
    label: string
    authorId: string
  }>
  messages: Array<{
    id: string
    authorId?: string | null
    createdAt?: string | Date
    text: string
    spoiler?: boolean
    replyTo?: string | null
    system?: boolean
    reactionCounts?: Array<{ emoji: string; count: number }>
  }>
}

const DEFAULT_THUMB =
  'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80'

const ROOMS_SQL = `
  SELECT
    record::id(id) AS id,
    name,
    vibe,
    status,
    record::id(host) AS hostId,
    yt_id AS ytId,
    nocookie,
    thumb,
    now_playing AS nowPlaying,
    duration_sec AS durationSec,
    elapsed_sec AS elapsedSec,
    started_at AS startedAt,
    description AS desc,
    pinned,
    intermission,
    intermission_note AS intermissionNote,
    slow_mode AS slowMode,
    emoji_only AS emojiOnly,
    quiet_count AS quietCount,
    topics,
    (SELECT VALUE record::id(in) FROM joined_room WHERE out = $parent.id) AS viewers,
    (
      SELECT record::id(id) AS id, question, options
      FROM hangout_poll
      WHERE room = $parent.id
      ORDER BY created_at DESC
    ) AS polls,
    (
      SELECT record::id(id) AS id, title, yt_id AS ytId, author.name AS by, duration_sec AS durationSec, votes
      FROM hangout_queue_item
      WHERE room = $parent.id AND status = 'queued'
      ORDER BY votes DESC, created_at ASC
    ) AS queue,
    (
      SELECT record::id(id) AS id, time_sec AS atSec, note AS label, record::id(author) AS authorId
      FROM hangout_moment
      WHERE room = $parent.id
      ORDER BY time_sec ASC, created_at ASC
    ) AS moments,
    (
      SELECT
        record::id(id) AS id,
        IF author != NONE { record::id(author) } ELSE { NONE } AS authorId,
        created_at AS createdAt,
        body AS text,
        spoiler,
        IF reply_to != NONE { record::id(reply_to) } ELSE { NONE } AS replyTo,
        is_system AS system,
        (SELECT emoji, count() AS count FROM reacted WHERE out = $parent.id GROUP BY emoji) AS reactionCounts
      FROM hangout_message
      WHERE room = $parent.id
      ORDER BY sort_order ASC, created_at ASC
    ) AS messages
  FROM hangout_room
  ORDER BY sort_order ASC, id ASC
`

const MEMBERS_SQL = `
  SELECT
    record::id(id) AS id,
    name,
    handle,
    role,
    mood,
    bio,
    avatar,
    illustrated AS illus
  FROM user
`

function formatDur(sec: number | undefined): string {
  if (!sec || sec <= 0) return 'Live'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function mapRooms(rows: RoomProjected[]): HangoutRoom[] {
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    vibe: row.vibe ?? 'Music',
    status: row.status ?? 'live',
    hostId: row.hostId ?? '',
    ytId: row.ytId || 'jfKfPfyJRdk',
    nocookie: row.nocookie ?? true,
    thumb: row.thumb || DEFAULT_THUMB,
    nowPlaying: row.nowPlaying || 'Live Stream',
    durationSec: Number(row.durationSec ?? 3600),
    elapsedSec: Number(row.elapsedSec ?? 0),
    startedLabel:
      row.status === 'replay' ? formatRelativeTime(row.startedAt) : 'Live now',
    desc: row.desc ?? '',
    pinned: row.pinned ?? '',
    intermission: Boolean(row.intermission),
    intermissionNote: row.intermissionNote || 'Back shortly.',
    slowMode: Number(row.slowMode ?? 0),
    emojiOnly: Boolean(row.emojiOnly),
    viewers: (row.viewers ?? []).filter(Boolean),
    quietCount: Number(row.quietCount ?? 0),
    topics: row.topics ?? [],
    queue: (row.queue ?? []).map((q) => ({
      id: q.id,
      title: q.title ?? 'Queued track',
      ytId: q.ytId || 'jfKfPfyJRdk',
      by: q.by ?? 'Member',
      duration: formatDur(q.durationSec),
      thumb: DEFAULT_THUMB,
      votes: Number(q.votes ?? 0)
    })),
    polls: row.polls ?? [],
    moments: (row.moments ?? []).map((mo) => ({
      id: mo.id,
      atSec: Number(mo.atSec ?? 0),
      label: mo.label ?? '',
      authorId: mo.authorId ?? '',
      shared: true
    })),
    messages: (row.messages ?? []).map((m) => {
      const reactions: Record<string, number> = {}
      for (const rc of m.reactionCounts ?? []) {
        if (rc.emoji) reactions[rc.emoji] = rc.count
      }
      return {
        id: m.id,
        authorId: m.authorId ?? undefined,
        time: formatClock(m.createdAt) || 'Just now',
        text: m.text ?? '',
        spoiler: Boolean(m.spoiler),
        replyTo: m.replyTo ?? null,
        reactions,
        system: Boolean(m.system)
      }
    })
  }))
}

function toMemberMap(rows: HangoutMember[]): Record<string, HangoutMember> {
  const out: Record<string, HangoutMember> = {}
  for (const m of rows) {
    out[m.id] = {
      ...m,
      handle: m.handle || m.id,
      role: m.role || 'Member',
      mood: (m.mood || 'Listening') as HangoutsMood
    }
  }
  return out
}

export async function loadHangoutsPageData(): Promise<{
  allRooms: HangoutRoom[]
  members: Record<string, HangoutMember>
  savedIds: string[]
}> {
  const db = await getSession()
  const [rooms, members, saved] = await db
    .query<[RoomProjected[], HangoutMember[], string[]]>(
      `${ROOMS_SQL}; ${MEMBERS_SQL}; SELECT VALUE record::id(out) FROM subscribes WHERE in = $auth.id AND record::tb(out) = 'hangout_room';`
    )
    .collect()

  return {
    allRooms: mapRooms(rooms ?? []),
    members: toMemberMap(members ?? []),
    savedIds: saved ?? []
  }
}

export async function getHangoutsMembersMap(): Promise<
  Record<string, HangoutMember>
> {
  const db = await getSession()
  const [rows] = await db.query<[HangoutMember[]]>(MEMBERS_SQL).collect()
  return toMemberMap(rows ?? [])
}

export async function listSavedRoomIds(): Promise<string[]> {
  const db = await getSession()
  const [rows] = await db
    .query<[string[]]>(surql`
      SELECT VALUE record::id(out) FROM subscribes
      WHERE in = $auth.id AND record::tb(out) = 'hangout_room'
    `)
    .collect()
  return rows ?? []
}

export async function listHangoutRooms(): Promise<HangoutRoom[]> {
  const db = await getSession()
  const [rows] = await db.query<[RoomProjected[]]>(ROOMS_SQL).collect()
  return mapRooms(rows ?? [])
}
