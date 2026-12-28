import { sql } from '#database'
import type { ActionContext } from '../../../framework/jsx.ts'
import type { EventFormat, QaItem, RsvpStatus } from './types.ts'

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
