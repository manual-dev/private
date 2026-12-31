import { getOrm, getUserEdgeTargetIds, idStr } from '#db'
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

const DEFAULT_THUMB =
  'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80'

function formatDur(sec: number | undefined): string {
  if (!sec || sec <= 0) return 'Live'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

async function fetchRoomsAndMembers(): Promise<{
  allRooms: HangoutRoom[]
  members: Record<string, HangoutMember>
}> {
  const db = await getOrm()
  const [
    roomRows,
    joinedRows,
    pollRows,
    queueRows,
    momentRows,
    messageRows,
    reactionRows,
    userRows
  ] = await db.batch(
    db
      .select('hangout_room')
      .orderBy('sort_order', 'ASC')
      .orderBy('id', 'ASC'),
    db.select('joined_room').return((e) => ({ in: e.in, out: e.out })),
    db.select('hangout_poll').orderBy('created_at', 'DESC'),
    db
      .select('hangout_queue_item')
      .where((q) => q.status.eq('queued'))
      .orderBy('votes', 'DESC')
      .orderBy('created_at', 'ASC'),
    db
      .select('hangout_moment')
      .orderBy('time_sec', 'ASC')
      .orderBy('created_at', 'ASC'),
    db
      .select('hangout_message')
      .orderBy('sort_order', 'ASC')
      .orderBy('created_at', 'ASC'),
    db.select('reacted').return((r) => ({ out: r.out, emoji: r.emoji })),
    db.select('user').return((u) => ({
      id: u.id,
      name: u.name,
      handle: u.handle,
      role: u.role,
      mood: u.mood,
      bio: u.bio,
      avatar: u.avatar,
      illustrated: u.illustrated
    }))
  )

  const members: Record<string, HangoutMember> = {}
  for (const u of userRows) {
    const id = idStr(u.id)
    members[id] = {
      id,
      name: u.name,
      handle: u.handle || id,
      role: u.role || 'Member',
      mood: (u.mood || 'Listening') as HangoutsMood,
      bio: u.bio ?? '',
      avatar: u.avatar ?? '',
      illus: Boolean(u.illustrated)
    }
  }

  const viewersByRoom = new Map<string, string[]>()
  for (const j of joinedRows) {
    const rid = idStr(j.out)
    const uid = idStr(j.in)
    if (!uid) continue
    const list = viewersByRoom.get(rid) ?? []
    list.push(uid)
    viewersByRoom.set(rid, list)
  }

  const pollsByRoom = new Map<string, HangoutRoom['polls']>()
  for (const p of pollRows) {
    const rid = idStr(p.room)
    const list = pollsByRoom.get(rid) ?? []
    list.push({
      id: idStr(p.id),
      question: p.question,
      options: p.options as HangoutRoom['polls'][number]['options']
    })
    pollsByRoom.set(rid, list)
  }

  const queueByRoom = new Map<string, HangoutRoom['queue']>()
  for (const q of queueRows) {
    const rid = idStr(q.room)
    const list = queueByRoom.get(rid) ?? []
    list.push({
      id: idStr(q.id),
      title: q.title ?? 'Queued track',
      ytId: q.yt_id || 'jfKfPfyJRdk',
      by: members[idStr(q.author)]?.name ?? 'Member',
      duration: formatDur(q.duration_sec),
      thumb: DEFAULT_THUMB,
      votes: Number(q.votes ?? 0)
    })
    queueByRoom.set(rid, list)
  }

  const momentsByRoom = new Map<string, HangoutRoom['moments']>()
  for (const mo of momentRows) {
    const rid = idStr(mo.room)
    const list = momentsByRoom.get(rid) ?? []
    list.push({
      id: idStr(mo.id),
      atSec: Number(mo.time_sec ?? 0),
      label: mo.note ?? '',
      authorId: idStr(mo.author),
      shared: true
    })
    momentsByRoom.set(rid, list)
  }

  const reactionsByMsg = new Map<string, Record<string, number>>()
  for (const r of reactionRows) {
    if (!r.emoji) continue
    const mid = idStr(r.out)
    const bucket = reactionsByMsg.get(mid) ?? {}
    bucket[r.emoji] = (bucket[r.emoji] ?? 0) + 1
    reactionsByMsg.set(mid, bucket)
  }

  const messagesByRoom = new Map<string, HangoutRoom['messages']>()
  for (const m of messageRows) {
    const rid = idStr(m.room)
    const mid = idStr(m.id)
    const list = messagesByRoom.get(rid) ?? []
    list.push({
      id: mid,
      authorId: m.author ? idStr(m.author) : undefined,
      time: formatClock(m.created_at) || 'Just now',
      text: m.body ?? '',
      spoiler: Boolean(m.spoiler),
      replyTo: m.reply_to ? idStr(m.reply_to) : null,
      reactions: reactionsByMsg.get(mid) ?? {},
      system: Boolean(m.is_system)
    })
    messagesByRoom.set(rid, list)
  }

  const allRooms: HangoutRoom[] = roomRows.map((row) => {
    const rid = idStr(row.id)
    return {
      id: rid,
      name: row.name,
      vibe: (row.vibe ?? 'Music') as HangoutsVibe,
      status: (row.status ?? 'live') as 'live' | 'replay',
      hostId: idStr(row.host),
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
      viewers: viewersByRoom.get(rid) ?? [],
      quietCount: Number(row.quiet_count ?? 0),
      topics: Array.isArray(row.topics) ? row.topics : [],
      queue: queueByRoom.get(rid) ?? [],
      polls: pollsByRoom.get(rid) ?? [],
      moments: momentsByRoom.get(rid) ?? [],
      messages: messagesByRoom.get(rid) ?? []
    }
  })

  return { allRooms, members }
}

export async function loadHangoutsPageData(): Promise<{
  allRooms: HangoutRoom[]
  members: Record<string, HangoutMember>
  savedIds: string[]
}> {
  const [{ allRooms, members }, user] = await Promise.all([
    fetchRoomsAndMembers(),
    getCurrentUser()
  ])
  const savedIds = user
    ? [...(await getUserEdgeTargetIds('subscribes', user.id, 'hangout_room'))]
    : []
  return { allRooms, members, savedIds }
}

export async function getHangoutsMembersMap(): Promise<
  Record<string, HangoutMember>
> {
  const db = await getOrm()
  const userRows = await db.select('user').return((u) => ({
    id: u.id,
    name: u.name,
    handle: u.handle,
    role: u.role,
    mood: u.mood,
    bio: u.bio,
    avatar: u.avatar,
    illustrated: u.illustrated
  }))
  const out: Record<string, HangoutMember> = {}
  for (const u of userRows) {
    const id = idStr(u.id)
    out[id] = {
      id,
      name: u.name,
      handle: u.handle || id,
      role: u.role || 'Member',
      mood: (u.mood || 'Listening') as HangoutsMood,
      bio: u.bio ?? '',
      avatar: u.avatar ?? '',
      illus: Boolean(u.illustrated)
    }
  }
  return out
}

export async function listSavedRoomIds(): Promise<string[]> {
  const user = await getCurrentUser()
  if (!user) return []
  return [
    ...(await getUserEdgeTargetIds('subscribes', user.id, 'hangout_room'))
  ]
}

export async function listHangoutRooms(): Promise<HangoutRoom[]> {
  const { allRooms } = await fetchRoomsAndMembers()
  return allRooms
}
