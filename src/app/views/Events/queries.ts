import { sql } from '#database'

import type {
  Member,
  QaItem,
  RsvpRecord,
  RsvpStatus,
  RunSlot,
  TempoEvent
} from './types.ts'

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
