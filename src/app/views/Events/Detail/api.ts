import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export type EventFormat = 'virtual' | 'physical' | 'hybrid'
export type RsvpStatus = 'going' | 'maybe' | 'waitlist' | 'none'

export interface RunSlot {
  offsetMin: number
  label: string
}

export interface QaItem {
  id: string
  by: string
  text: string
  votes: number
  anon: boolean
  createdAt: string
}

export interface DetailEvent {
  id: string
  title: string
  format: EventFormat
  topic: string
  start: string
  durationMin: number
  hostId: string
  city?: string
  venue?: string
  platform?: string
  capacity: number
  goingCount: number
  price: string
  image: string
  desc: string
  runOfShow: RunSlot[]
  qa: QaItem[]
}

export interface DetailMember {
  id: string
  name: string
}

interface EventRow {
  id: string
  title: string
  format: EventFormat
  topic: string
  start_iso: string
  duration_min: number
  host_id: string
  city: string | null
  venue: string | null
  platform: string | null
  capacity: number
  going_count: number
  price: string
  image: string
  desc: string
  run_of_show_json: string
  qa_json: string
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function validStatus(val: string): val is RsvpStatus {
  return (
    val === 'going' ||
    val === 'maybe' ||
    val === 'waitlist' ||
    val === 'none'
  )
}

function readCookieValue(
  header: string,
  name: string
): string | null {
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) {
      continue
    }
    const key = part.slice(0, idx).trim()
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim())
    }
  }
  return null
}

export function readAnonQaPref(cookieHeader: string): boolean {
  return readCookieValue(cookieHeader, 'ev_anon_qa') !== '0'
}

export async function getEventById(
  id: string
): Promise<DetailEvent | null> {
  const [rows, err] = await sql<EventRow>`
    SELECT
      id, title, format, topic, start_iso, duration_min, host_id,
      city, venue, platform, capacity, going_count, price, image, desc,
      run_of_show_json, qa_json
    FROM events_items
    WHERE id = ${id}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  const row = rows[0]
  if (!row) {
    return null
  }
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
    platform: row.platform ?? undefined,
    capacity: Number(row.capacity),
    goingCount: Number(row.going_count),
    price: row.price,
    image: row.image,
    desc: row.desc,
    runOfShow: parseJson<RunSlot[]>(row.run_of_show_json, []),
    qa: parseJson<QaItem[]>(row.qa_json, [])
  }
}

export async function getEventHost(
  id: string
): Promise<DetailMember | null> {
  const [rows, err] = await sql<DetailMember>`
    SELECT id, name FROM users WHERE id = ${id} LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows[0] ?? null
}

export async function getEventRsvpStatus(
  eventId: string
): Promise<string | null> {
  const [rows, err] = await sql<{ status: string }>`
    SELECT status FROM events_rsvps WHERE event_id = ${eventId} LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows[0]?.status ?? null
}

export async function isEventSaved(
  eventId: string
): Promise<boolean> {
  const [rows, err] = await sql<{ event_id: string }>`
    SELECT event_id FROM events_saved WHERE event_id = ${eventId} LIMIT 1
  `
  if (err) {
    throw err
  }
  return Boolean(rows[0])
}

export async function toggleEventRsvp({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  if (!eventId) {
    return
  }

  const [evRows, evErr] = await sql<{
    id: string
    going_count: number
    capacity: number
  }>`
    SELECT id, going_count, capacity FROM events_items WHERE id = ${eventId} LIMIT 1
  `
  if (evErr || !evRows[0]) {
    return
  }
  const event = evRows[0]

  const [existingRows] = await sql<{ status: string }>`
    SELECT status FROM events_rsvps WHERE event_id = ${eventId} LIMIT 1
  `
  const existing = existingRows[0]

  const requested = str(data.status)
  let targetStatus: RsvpStatus = 'going'
  if (validStatus(requested)) {
    targetStatus = requested
  } else if (existing?.status === 'going') {
    targetStatus = 'none'
  } else if (
    event.capacity > 0 &&
    event.going_count >= event.capacity
  ) {
    targetStatus = 'waitlist'
  }

  let delta = 0
  if (existing?.status === 'going' && targetStatus !== 'going') {
    delta = -1
  } else if (
    existing?.status !== 'going' &&
    targetStatus === 'going'
  ) {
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

export async function toggleSavedEvent({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  if (!eventId) {
    return
  }

  const [existingRows] = await sql<{ event_id: string }>`
    SELECT event_id FROM events_saved WHERE event_id = ${eventId} LIMIT 1
  `
  if (existingRows[0]) {
    await sql`DELETE FROM events_saved WHERE event_id = ${eventId}`
    return
  }

  await sql`INSERT INTO events_saved (event_id) VALUES (${eventId})`
}

export async function submitEventQuestion({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  const text = str(data.text)
  if (!eventId || !text) {
    return
  }

  const [rows, err] = await sql<{ qa_json: string }>`
    SELECT qa_json FROM events_items WHERE id = ${eventId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  const qa = parseJson<QaItem[]>(rows[0].qa_json, [])
  const anon =
    data.anon === 'true' || data.anon === 'on' || data.anon === true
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

export async function upvoteEventQuestion({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  const questionId = str(data.questionId)
  if (!eventId || !questionId) {
    return
  }

  const [rows, err] = await sql<{ qa_json: string }>`
    SELECT qa_json FROM events_items WHERE id = ${eventId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  let qa: QaItem[] = []
  try {
    qa = JSON.parse(rows[0].qa_json) as QaItem[]
  } catch {
    return
  }

  const next = qa.map((item) =>
    item.id === questionId
      ? { ...item, votes: Number(item.votes) + 1 }
      : item
  )

  await sql`
    UPDATE events_items SET qa_json = ${JSON.stringify(next)} WHERE id = ${eventId}
  `
}
