import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export type EventFormat = 'virtual' | 'physical' | 'hybrid'
export type RsvpStatus = 'going' | 'maybe' | 'waitlist' | 'none'

export interface AgendaMember {
  id: string
  name: string
}

export interface AgendaEvent {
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
  access: string[]
  image: string
  desc: string
}

export interface AgendaRsvp {
  status: RsvpStatus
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

export async function listAgendaMembers(): Promise<
  Record<string, AgendaMember>
> {
  const [rows, err] = await sql<AgendaMember>`
    SELECT id, name FROM users
  `
  if (err) {
    throw err
  }
  const out: Record<string, AgendaMember> = {}
  for (const row of rows) {
    out[row.id] = row
  }
  return out
}

export async function listAgendaRsvps(): Promise<
  Record<string, AgendaRsvp>
> {
  const [rows, err] = await sql<{ event_id: string; status: string }>`
    SELECT event_id, status FROM events_rsvps
  `
  if (err) {
    throw err
  }
  const out: Record<string, AgendaRsvp> = {}
  for (const row of rows) {
    out[row.event_id] = { status: row.status as RsvpStatus }
  }
  return out
}

export async function listAgendaSavedIds(): Promise<string[]> {
  const [rows, err] = await sql<{ event_id: string }>`
    SELECT event_id FROM events_saved
  `
  if (err) {
    throw err
  }
  return rows.map((r) => r.event_id)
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
