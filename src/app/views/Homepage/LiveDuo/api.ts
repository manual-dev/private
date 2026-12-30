import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface LiveDuoData {
  room: {
    id: string
    name: string
    desc: string
    thumb: string
    viewerCount: number
  } | null
  event: {
    id: string
    title: string
    desc: string
    image: string
    startIso: string
    going: boolean
  } | null
}

function parseJsonArray(raw: string): unknown[] {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function getLiveDuoData(): Promise<LiveDuoData> {
  const [[roomRows], [eventRows]] = await Promise.all([
    sql<{
      id: string
      name: string
      desc: string
      thumb: string
      viewers_json: string
      quiet_count: number
    }>`
      SELECT id, name, desc, thumb, viewers_json, quiet_count
      FROM hangouts_rooms
      WHERE status = 'live'
      ORDER BY sort_order ASC
      LIMIT 1
    `,
    sql<{
      id: string
      title: string
      desc: string
      image: string
      start_iso: string
      rsvp_status: string | null
    }>`
      SELECT e.id, e.title, e.desc, e.image, e.start_iso, r.status AS rsvp_status
      FROM events_items e
      LEFT JOIN events_rsvps r ON r.event_id = e.id
      ORDER BY e.start_iso ASC
      LIMIT 1
    `
  ])

  const room = roomRows[0]
    ? {
        id: roomRows[0].id,
        name: roomRows[0].name,
        desc: roomRows[0].desc,
        thumb: roomRows[0].thumb,
        viewerCount:
          parseJsonArray(roomRows[0].viewers_json).length +
          Number(roomRows[0].quiet_count)
      }
    : null

  const event = eventRows[0]
    ? {
        id: eventRows[0].id,
        title: eventRows[0].title,
        desc: eventRows[0].desc,
        image: eventRows[0].image,
        startIso: eventRows[0].start_iso,
        going: eventRows[0].rsvp_status === 'going'
      }
    : null

  return { room, event }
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

  let targetStatus = 'going'
  if (existing?.status === 'going') {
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
