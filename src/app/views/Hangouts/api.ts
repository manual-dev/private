import { rawId, recordId, surqlBatch } from '#database'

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
  handle?: string
  role?: string
  mood?: string
  bio?: string
  avatar?: string
  illustrated?: boolean
}

interface RoomQueueItem {
  id: string
  title: string
  ytId: string
  by: string
  duration: string
  thumb: string
  votes: number
}

interface RoomMomentItem {
  id: string
  atSec: number
  label: string
  authorId: string
  shared: boolean
}

interface RoomRow {
  id: string
  name: string
  vibe?: HangoutsVibe
  status?: 'live' | 'replay'
  live?: boolean
  host?: string
  yt_id?: string
  nocookie?: boolean
  thumb?: string
  now_playing?: string
  duration_sec?: number
  elapsed_sec?: number
  started_label?: string
  desc?: string
  topic?: string
  pinned?: string
  intermission?: boolean
  intermission_note?: string
  slow_mode?: number
  emoji_only?: boolean
  viewers?: string[]
  quiet_count?: number
  topics?: string[]
  queue?: RoomQueueItem[]
  moments?: RoomMomentItem[]
}

interface PollRow {
  id: string
  room?: string
  question?: string
  options?: Array<{ label: string; votes: number }>
}

interface MessageRow {
  id: string
  room?: string
  author?: string | null
  time_label?: string
  text?: string
  body?: string
  spoiler?: boolean
  reply_to?: string | null
  reactions?: Record<string, number>
  is_system?: boolean
}

const CURRENT_USER_ID = 'nina'

function mapMembers(rows: MemberRow[]): Record<string, HangoutMember> {
  const out: Record<string, HangoutMember> = {}
  for (const row of rows) {
    const id = rawId(row.id)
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
  pollRows: PollRow[],
  msgRows: MessageRow[],
  reactEdges: Array<{ out: string; emoji?: string }>
): HangoutRoom[] {
  const reactsByMsg = new Map<string, Record<string, number>>()
  for (const edge of reactEdges) {
    const msgId = rawId(edge.out)
    const emoji = edge.emoji
    if (!msgId || !emoji) {
      continue
    }
    const rec = reactsByMsg.get(msgId) ?? {}
    rec[emoji] = (rec[emoji] ?? 0) + 1
    reactsByMsg.set(msgId, rec)
  }

  const pollsByRoom = new Map<string, HangoutRoom['polls']>()
  for (const p of pollRows) {
    const roomId = rawId(p.room)
    if (!roomId) {
      continue
    }
    const list = pollsByRoom.get(roomId) ?? []
    list.push({
      id: rawId(p.id),
      question: p.question ?? '',
      options: Array.isArray(p.options) ? p.options : []
    })
    pollsByRoom.set(roomId, list)
  }

  const msgsByRoom = new Map<string, HangoutRoom['messages']>()
  for (const m of msgRows) {
    const roomId = rawId(m.room)
    const msgId = rawId(m.id)
    if (!roomId) {
      continue
    }
    const list = msgsByRoom.get(roomId) ?? []
    const edgeReacts = reactsByMsg.get(msgId)
    const storedReacts =
      m.reactions && typeof m.reactions === 'object'
        ? m.reactions
        : {}
    list.push({
      id: msgId,
      authorId: m.author ? rawId(m.author) : undefined,
      time: m.time_label ?? 'Just now',
      text: m.text ?? m.body ?? '',
      spoiler: Boolean(m.spoiler),
      replyTo: m.reply_to ?? null,
      reactions: edgeReacts ?? storedReacts,
      system: Boolean(m.is_system)
    })
    msgsByRoom.set(roomId, list)
  }

  return rows.map((row) => {
    const id = rawId(row.id)
    return {
      id,
      name: row.name,
      vibe: row.vibe ?? 'Music',
      status: row.status ?? (row.live ? 'live' : 'replay'),
      hostId: rawId(row.host),
      ytId: row.yt_id ?? 'jfKfPfyJRdk',
      nocookie: row.nocookie ?? true,
      thumb:
        row.thumb ??
        'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
      nowPlaying: row.now_playing ?? 'Live Stream',
      durationSec: Number(row.duration_sec ?? 3600),
      elapsedSec: Number(row.elapsed_sec ?? 0),
      startedLabel: row.started_label ?? 'Live now',
      desc: row.desc ?? row.topic ?? '',
      pinned: row.pinned ?? '',
      intermission: Boolean(row.intermission),
      intermissionNote: row.intermission_note ?? 'Back shortly.',
      slowMode: Number(row.slow_mode ?? 0),
      emojiOnly: Boolean(row.emoji_only),
      viewers: Array.isArray(row.viewers) ? row.viewers : [],
      quietCount: Number(row.quiet_count ?? 0),
      topics: Array.isArray(row.topics) ? row.topics : [],
      queue: Array.isArray(row.queue) ? row.queue : [],
      polls: pollsByRoom.get(id) ?? [],
      moments: Array.isArray(row.moments) ? row.moments : [],
      messages: msgsByRoom.get(id) ?? []
    }
  })
}

export async function loadHangoutsPageData(): Promise<{
  allRooms: HangoutRoom[]
  members: Record<string, HangoutMember>
  savedIds: string[]
}> {
  const userRec = recordId('user', CURRENT_USER_ID)
  const [results, err] = await surqlBatch`
    SELECT * FROM hangout_room ORDER BY sort_order ASC, id ASC;
    SELECT id, room, question, options FROM hangout_poll ORDER BY created_at DESC;
    SELECT id, room, author, time_label, text, body, spoiler, reply_to, reactions, is_system FROM hangout_message ORDER BY sort_order ASC, created_at ASC;
    SELECT out, emoji FROM reacted WHERE record::tb(out) = 'hangout_message';
    SELECT id, name, handle, role, mood, bio, avatar, illustrated FROM user;
    SELECT out FROM subscribes WHERE in = ${userRec} AND record::tb(out) = 'hangout_room';
  `
  if (err) {
    throw err
  }
  const rooms = (results[0] ?? []) as RoomRow[]
  const polls = (results[1] ?? []) as PollRow[]
  const msgs = (results[2] ?? []) as MessageRow[]
  const reacts = (results[3] ?? []) as Array<{ out: string; emoji?: string }>
  const members = (results[4] ?? []) as MemberRow[]
  const saved = (results[5] ?? []) as Array<{ out: string }>

  return {
    allRooms: rooms.length > 0 ? mapRooms(rooms, polls, msgs, reacts) : [],
    members: mapMembers(members),
    savedIds: saved.map((r) => rawId(r.out))
  }
}

export async function getHangoutsMembersMap(): Promise<
  Record<string, HangoutMember>
> {
  const [results, err] = await surqlBatch`
    SELECT id, name, handle, role, mood, bio, avatar, illustrated FROM user;
  `
  if (err) {
    throw err
  }
  return mapMembers((results[0] ?? []) as MemberRow[])
}

export async function listSavedRoomIds(): Promise<string[]> {
  const userRec = recordId('user', CURRENT_USER_ID)
  const [results, err] = await surqlBatch`
    SELECT out FROM subscribes WHERE in = ${userRec} AND record::tb(out) = 'hangout_room';
  `
  if (err) {
    throw err
  }
  return ((results[0] ?? []) as Array<{ out: string }>).map((r) =>
    rawId(r.out)
  )
}

export async function listHangoutRooms(): Promise<HangoutRoom[]> {
  const [results, err] = await surqlBatch`
    SELECT * FROM hangout_room ORDER BY sort_order ASC, id ASC;
    SELECT id, room, question, options FROM hangout_poll ORDER BY created_at DESC;
    SELECT id, room, author, time_label, text, body, spoiler, reply_to, reactions, is_system FROM hangout_message ORDER BY sort_order ASC, created_at ASC;
    SELECT out, emoji FROM reacted WHERE record::tb(out) = 'hangout_message';
  `
  if (err) {
    throw err
  }
  const rows = (results[0] ?? []) as RoomRow[]
  if (rows.length === 0) {
    return []
  }
  return mapRooms(
    rows,
    (results[1] ?? []) as PollRow[],
    (results[2] ?? []) as MessageRow[],
    (results[3] ?? []) as Array<{ out: string; emoji?: string }>
  )
}
