import { db } from '#db'

import type { QaItem, RsvpStatus } from './types.ts'

export async function toggleEventRsvp(
  data: { eventId?: string; status?: RsvpStatus } = {}
): Promise<{ ok: boolean; status: RsvpStatus; goingCount: number }> {
  const eventId = (data.eventId ?? '').trim()
  if (!eventId) {
    throw new Error('Missing eventId')
  }

  const event = await db.get<{
    id: string
    going_count: number
    capacity: number
  }>('SELECT id, going_count, capacity FROM events_items WHERE id = ?', [eventId])
  if (!event) {
    throw new Error('Event not found')
  }

  const existing = await db.get<{ status: string }>(
    'SELECT status FROM events_rsvps WHERE event_id = ?',
    [eventId]
  )

  const targetStatus: RsvpStatus = data.status
    ? data.status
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
    await db.run('DELETE FROM events_rsvps WHERE event_id = ?', [eventId])
  } else if (existing) {
    await db.run(
      'UPDATE events_rsvps SET status = ? WHERE event_id = ?',
      [targetStatus, eventId]
    )
  } else {
    await db.run(
      'INSERT INTO events_rsvps (event_id, status, plus_one, show_card, note, reminder) VALUES (?, ?, 0, 1, ?, 1)',
      [eventId, targetStatus, '']
    )
  }

  const nextGoing = Math.max(0, Number(event.going_count) + delta)
  if (delta !== 0) {
    await db.run(
      'UPDATE events_items SET going_count = ? WHERE id = ?',
      [nextGoing, eventId]
    )
  }

  return { ok: true, status: targetStatus, goingCount: nextGoing }
}

export async function toggleSavedEvent(
  data: { eventId?: string } = {}
): Promise<{ ok: boolean; saved: boolean }> {
  const eventId = (data.eventId ?? '').trim()
  if (!eventId) {
    throw new Error('Missing eventId')
  }

  const existing = await db.get<{ event_id: string }>(
    'SELECT event_id FROM events_saved WHERE event_id = ?',
    [eventId]
  )

  if (existing) {
    await db.run('DELETE FROM events_saved WHERE event_id = ?', [eventId])
    return { ok: true, saved: false }
  }

  await db.run('INSERT INTO events_saved (event_id) VALUES (?)', [eventId])
  return { ok: true, saved: true }
}

export async function submitEventQuestion(
  data: { eventId?: string; text?: string; anon?: boolean } = {}
): Promise<{ ok: boolean; qa: QaItem[] }> {
  const eventId = (data.eventId ?? '').trim()
  const text = (data.text ?? '').trim()
  if (!eventId || !text) {
    throw new Error('Missing eventId or question text')
  }

  const row = await db.get<{ qa_json: string }>(
    'SELECT qa_json FROM events_items WHERE id = ?',
    [eventId]
  )
  if (!row) {
    throw new Error('Event not found')
  }

  let qa: QaItem[] = []
  try {
    qa = JSON.parse(row.qa_json) as QaItem[]
  } catch {
    qa = []
  }

  const anon = Boolean(data.anon)
  qa.push({
    id: `q-${Date.now()}`,
    by: anon ? 'Anonymous attendee' : 'You',
    text,
    votes: 1,
    anon,
    createdAt: new Date().toISOString()
  })

  await db.run(
    'UPDATE events_items SET qa_json = ? WHERE id = ?',
    [JSON.stringify(qa), eventId]
  )

  return { ok: true, qa }
}

export async function createEvent(
  data: {
    title?: string
    format?: 'virtual' | 'physical' | 'hybrid'
    topic?: string
    date?: string
    time?: string
    durationMin?: number
    city?: string
    venue?: string
    platform?: string
    streamUrl?: string
    capacity?: number
    price?: string
    desc?: string
  } = {}
): Promise<{ ok: boolean; id: string }> {
  const title = (data.title ?? '').trim()
  if (!title) {
    throw new Error('Title is required')
  }

  const id = `ev-${Date.now()}`
  const format = data.format ?? 'virtual'
  const topic = (data.topic ?? 'design').trim()
  const dateStr = (data.date ?? '2026-12-28').trim()
  const timeStr = (data.time ?? '16:00').trim()
  const startIso = new Date(`${dateStr}T${timeStr}:00Z`).toISOString()
  const durationMin = Math.max(15, Number(data.durationMin ?? 90))
  const capacity = Math.max(0, Number(data.capacity ?? 40))
  const price = (data.price ?? 'Free').trim() || 'Free'
  const desc = (data.desc ?? '').trim()
  const city = format === 'virtual' ? null : (data.city ?? 'Tbilisi').trim()
  const venue = format === 'virtual' ? null : (data.venue ?? 'Community Hall').trim()
  const platform = format === 'physical' ? null : (data.platform ?? 'Tempo Live Room').trim()
  const streamUrl = format === 'physical' ? null : (data.streamUrl ?? '').trim() || null

  await db.run(
    `INSERT INTO events_items (
      id, title, format, topic, start_iso, duration_min, host_id,
      city, venue, platform, stream_url, capacity, going_count, private_count,
      listed_guests_json, price, access_json, image, desc, run_of_show_json, qa_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, '[]', ?, '["captions"]', ?, ?, '[]', '[]')`,
    [
      id,
      title,
      format,
      topic,
      startIso,
      durationMin,
      'maya',
      city,
      venue,
      platform,
      streamUrl,
      capacity,
      price,
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=82',
      desc || 'A community gathering on Tempo.'
    ]
  )

  return { ok: true, id }
}
