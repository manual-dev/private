import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { sql } from '#database'

import type { ActionContext } from '../../../framework/jsx.ts'
import type {
  EventFormat,
  Member,
  QaItem,
  RsvpRecord,
  RsvpStatus,
  RunSlot,
  TempoEvent
} from './types.ts'

export interface EventsPrefs {
  showCard: boolean
  showCity: boolean
  anonQa: boolean
}

const PREF_COOKIES = {
  showCard: 'ev_show_card',
  showCity: 'ev_show_city',
  anonQa: 'ev_anon_qa'
} as const

const COOKIE_MAX_AGE = 31536000

function readCookieValue(header: string, name: string): string | null {
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim())
    }
  }
  return null
}

export function readEventsPrefs(cookieHeader: string): EventsPrefs {
  const showCard = readCookieValue(cookieHeader, PREF_COOKIES.showCard)
  const showCity = readCookieValue(cookieHeader, PREF_COOKIES.showCity)
  const anonQa = readCookieValue(cookieHeader, PREF_COOKIES.anonQa)
  return {
    showCard: showCard !== '0',
    showCity: showCity === '1',
    anonQa: anonQa !== '0'
  }
}

export function toggleEventsPref({ data }: ActionContext): Response {
  const { request } = getContext()
  const prefKey = str(data.pref)
  if (
    prefKey !== 'showCard' &&
    prefKey !== 'showCity' &&
    prefKey !== 'anonQa'
  ) {
    return new Response(null, { status: constants.HTTP_STATUS_BAD_REQUEST })
  }

  const current = readEventsPrefs(request.headers.get('cookie') ?? '')
  const nextVal = !current[prefKey]
  const cookieName = PREF_COOKIES[prefKey]

  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${cookieName}=${nextVal ? '1' : '0'}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}

interface MemberRow {
  id: string
  name: string
  handle: string
  role: string
  city: string
  tz: string
  bio: string
  mutual: number
  avatar: string
  illus: number
}

interface EventRow {
  id: string
  title: string
  format: TempoEvent['format']
  topic: string
  start_iso: string
  duration_min: number
  host_id: string
  city: string | null
  venue: string | null
  address: string | null
  transit: string | null
  lat: number | null
  lng: number | null
  venue_tz: string | null
  platform: string | null
  stream_url: string | null
  capacity: number
  going_count: number
  private_count: number
  listed_guests_json: string
  price: string
  access_json: string
  image: string
  desc: string
  run_of_show_json: string
  qa_json: string
}

interface RsvpRow {
  event_id: string
  status: string
  plus_one: number
  show_card: number
  note: string
  reminder: number
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function mapMember(row: MemberRow): Member {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role,
    city: row.city,
    tz: row.tz,
    bio: row.bio,
    mutual: Number(row.mutual),
    avatar: row.avatar,
    illus: row.illus === 1
  }
}

function mapEvent(row: EventRow): TempoEvent {
  return {
    id: row.id,
    title: row.title,
    format: row.format,
    topic: row.topic,
    start: row.start_iso,
    durationMin: Number(row.duration_min),
    hostId: row.host_id,
    city: row.city ?? undefined,
    venue: row.venue ?? undefined,
    address: row.address ?? undefined,
    transit: row.transit ?? undefined,
    lat: row.lat,
    lng: row.lng,
    venueTz: row.venue_tz ?? undefined,
    platform: row.platform ?? undefined,
    streamUrl: row.stream_url ?? undefined,
    capacity: Number(row.capacity),
    goingCount: Number(row.going_count),
    privateCount: Number(row.private_count),
    listedGuests: parseJson<string[]>(row.listed_guests_json, []),
    price: row.price,
    access: parseJson<string[]>(row.access_json, []),
    image: row.image,
    desc: row.desc,
    runOfShow: parseJson<RunSlot[]>(row.run_of_show_json, []),
    qa: parseJson<QaItem[]>(row.qa_json, [])
  }
}

export async function listEventsMembers(): Promise<Record<string, Member>> {
  const [rows, err] = await sql<MemberRow>`
    SELECT id, name, handle, role, city, tz, bio, mutual, avatar, illus
    FROM events_members
  `
  if (err) {
    throw err
  }
  const out: Record<string, Member> = {}
  for (const row of rows) {
    out[row.id] = mapMember(row)
  }
  return out
}

export async function getEventsMember(id: string): Promise<Member | null> {
  const [rows, err] = await sql<MemberRow>`
    SELECT id, name, handle, role, city, tz, bio, mutual, avatar, illus
    FROM events_members
    WHERE id = ${id}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows[0] ? mapMember(rows[0]) : null
}

export async function listEvents(): Promise<TempoEvent[]> {
  const [rows, err] = await sql<EventRow>`
    SELECT
      id, title, format, topic, start_iso, duration_min, host_id,
      city, venue, address, transit, lat, lng, venue_tz, platform, stream_url,
      capacity, going_count, private_count, listed_guests_json, price, access_json,
      image, desc, run_of_show_json, qa_json
    FROM events_items
    ORDER BY start_iso ASC
  `
  if (err) {
    throw err
  }
  return rows.map(mapEvent)
}

export async function getEventById(id: string): Promise<TempoEvent | null> {
  const [rows, err] = await sql<EventRow>`
    SELECT
      id, title, format, topic, start_iso, duration_min, host_id,
      city, venue, address, transit, lat, lng, venue_tz, platform, stream_url,
      capacity, going_count, private_count, listed_guests_json, price, access_json,
      image, desc, run_of_show_json, qa_json
    FROM events_items
    WHERE id = ${id}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows[0] ? mapEvent(rows[0]) : null
}

export async function listEventsRsvps(): Promise<Record<string, RsvpRecord>> {
  const [rows, err] = await sql<RsvpRow>`
    SELECT event_id, status, plus_one, show_card, note, reminder
    FROM events_rsvps
  `
  if (err) {
    throw err
  }
  const out: Record<string, RsvpRecord> = {}
  for (const row of rows) {
    out[row.event_id] = {
      status: row.status as RsvpStatus,
      plusOne: Number(row.plus_one),
      showCard: row.show_card === 1,
      note: row.note,
      reminder: row.reminder === 1
    }
  }
  return out
}

export async function listSavedEventIds(): Promise<string[]> {
  const [rows, err] = await sql<{ event_id: string }>`
    SELECT event_id FROM events_saved
  `
  if (err) {
    throw err
  }
  return rows.map((r) => r.event_id)
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function validStatus(val: string): val is RsvpStatus {
  return val === 'going' || val === 'maybe' || val === 'waitlist' || val === 'none'
}

function validFormat(val: string): val is EventFormat {
  return val === 'virtual' || val === 'physical' || val === 'hybrid'
}

function safeStreamUrl(raw: string): string | null {
  if (!raw) return null
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export async function toggleEventRsvp({ data }: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  if (!eventId) return

  const [evRows, evErr] = await sql<{
    id: string
    going_count: number
    capacity: number
  }>`
    SELECT id, going_count, capacity FROM events_items WHERE id = ${eventId} LIMIT 1
  `
  if (evErr || !evRows[0]) return
  const event = evRows[0]

  const [existingRows] = await sql<{ status: string }>`
    SELECT status FROM events_rsvps WHERE event_id = ${eventId} LIMIT 1
  `
  const existing = existingRows[0]

  const requested = str(data.status)
  const targetStatus: RsvpStatus = validStatus(requested)
    ? requested
    : existing?.status === 'going'
      ? 'none'
      : event.capacity > 0 && event.going_count >= event.capacity
        ? 'waitlist'
        : 'going'

  let delta = 0
  if (existing?.status === 'going' && targetStatus !== 'going') {
    delta = -1
  } else if (existing?.status !== 'going' && targetStatus === 'going') {
    delta = 1
  }

  if (targetStatus === 'none') {
    await sql`DELETE FROM events_rsvps WHERE event_id = ${eventId}`
  } else if (existing) {
    await sql`
      UPDATE events_rsvps SET status = ${targetStatus} WHERE event_id = ${eventId}
    `
  } else {
    await sql`
      INSERT INTO events_rsvps (event_id, status, plus_one, show_card, note, reminder)
      VALUES (${eventId}, ${targetStatus}, 0, 1, '', 1)
    `
  }

  if (delta !== 0) {
    const nextGoing = Math.max(0, Number(event.going_count) + delta)
    await sql`
      UPDATE events_items SET going_count = ${nextGoing} WHERE id = ${eventId}
    `
  }
}

export async function toggleSavedEvent({ data }: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  if (!eventId) return

  const [existingRows] = await sql<{ event_id: string }>`
    SELECT event_id FROM events_saved WHERE event_id = ${eventId} LIMIT 1
  `
  if (existingRows[0]) {
    await sql`DELETE FROM events_saved WHERE event_id = ${eventId}`
    return
  }

  await sql`INSERT INTO events_saved (event_id) VALUES (${eventId})`
}

export async function submitEventQuestion({ data }: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  const text = str(data.text)
  if (!eventId || !text) return

  const [rows, err] = await sql<{ qa_json: string }>`
    SELECT qa_json FROM events_items WHERE id = ${eventId} LIMIT 1
  `
  if (err || !rows[0]) return

  let qa: QaItem[] = []
  try {
    qa = JSON.parse(rows[0].qa_json) as QaItem[]
  } catch {
    qa = []
  }

  const anon = data.anon === 'true' || data.anon === 'on' || data.anon === true
  qa.push({
    id: `q-${Date.now()}`,
    by: anon ? 'Anonymous attendee' : 'You',
    text: text.slice(0, 400),
    votes: 1,
    anon,
    createdAt: new Date().toISOString()
  })

  await sql`
    UPDATE events_items SET qa_json = ${JSON.stringify(qa)} WHERE id = ${eventId}
  `
}

export async function upvoteEventQuestion({ data }: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  const questionId = str(data.questionId)
  if (!eventId || !questionId) return

  const [rows, err] = await sql<{ qa_json: string }>`
    SELECT qa_json FROM events_items WHERE id = ${eventId} LIMIT 1
  `
  if (err || !rows[0]) return

  let qa: QaItem[] = []
  try {
    qa = JSON.parse(rows[0].qa_json) as QaItem[]
  } catch {
    return
  }

  const next = qa.map((item) =>
    item.id === questionId ? { ...item, votes: Number(item.votes) + 1 } : item
  )

  await sql`
    UPDATE events_items SET qa_json = ${JSON.stringify(next)} WHERE id = ${eventId}
  `
}

export async function createEvent({ data }: ActionContext): Promise<void> {
  const title = str(data.title).slice(0, 120)
  if (!title) return

  const id = `ev-${Date.now()}`
  const rawFormat = str(data.format)
  const format: EventFormat = validFormat(rawFormat) ? rawFormat : 'virtual'
  const topic = str(data.topic) || 'design'
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(str(data.date)) ? str(data.date) : '2026-12-28'
  const timeStr = /^\d{2}:\d{2}$/.test(str(data.time)) ? str(data.time) : '16:00'
  const parsedDate = new Date(`${dateStr}T${timeStr}:00Z`)
  const startIso = Number.isNaN(parsedDate.getTime())
    ? '2026-12-28T16:00:00.000Z'
    : parsedDate.toISOString()
  const durationMin = Math.max(15, Math.min(480, Number(data.durationMin ?? 90) || 90))
  const capacity = Math.max(0, Math.min(2000, Number(data.capacity ?? 40) || 0))
  const price = str(data.price).slice(0, 40) || 'Free'
  const desc = str(data.desc).slice(0, 600) || 'A community gathering on Tempo.'
  const city = format === 'virtual' ? null : str(data.city) || 'Tbilisi'
  const venue = format === 'virtual' ? null : str(data.venue) || 'Community Hall'
  const platform = format === 'physical' ? null : str(data.platform) || 'Tempo Live Room'
  const streamUrl = format === 'physical' ? null : safeStreamUrl(str(data.streamUrl))
  const rawAccess = data.access
  const accessList = Array.isArray(rawAccess)
    ? rawAccess.filter((x): x is string => typeof x === 'string')
    : typeof rawAccess === 'string' && rawAccess
      ? [rawAccess]
      : ['captions']

  await sql`
    INSERT INTO events_items (
      id, title, format, topic, start_iso, duration_min, host_id,
      city, venue, platform, stream_url, capacity, going_count, private_count,
      listed_guests_json, price, access_json, image, desc, run_of_show_json, qa_json
    ) VALUES (
      ${id}, ${title}, ${format}, ${topic}, ${startIso}, ${durationMin}, 'maya',
      ${city}, ${venue}, ${platform}, ${streamUrl}, ${capacity}, 1, 0,
      '[]', ${price}, ${JSON.stringify(accessList)},
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=82',
      ${desc}, '[]', '[]'
    )
  `
}
