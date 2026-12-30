import { asRoot, rawId, recordId, surql, surqlOne } from '#database'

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
  const [rows, err] = await surql<{ id: unknown; name: string }>`
    SELECT id, name FROM user
  `
  if (err) {
    throw err
  }
  const out: Record<string, AgendaMember> = {}
  for (const row of rows) {
    const id = rawId(row.id)
    out[id] = { id, name: row.name }
  }
  return out
}

export async function listAgendaRsvps(): Promise<
  Record<string, AgendaRsvp>
> {
  const [rows, err] = await asRoot(() =>
    surql<{ out: unknown; status: string }>`
      SELECT out, status FROM attends WHERE record::tb(out) = 'event'
    `
  )
  if (err) {
    throw err
  }
  const out: Record<string, AgendaRsvp> = {}
  for (const row of rows) {
    out[rawId(row.out)] = { status: row.status as RsvpStatus }
  }
  return out
}

export async function listAgendaSavedIds(): Promise<string[]> {
  const [rows, err] = await asRoot(() =>
    surql<{ out: unknown }>`
      SELECT out FROM bookmarked WHERE record::tb(out) = 'event'
    `
  )
  if (err) {
    throw err
  }
  return rows.map((r) => rawId(r.out))
}

export async function toggleEventRsvp({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  if (!eventId) {
    return
  }

  const evRec = recordId('event', eventId)
  const meRec = recordId('user', 'devon')

  const [event, evErr] = await surqlOne<{
    id: unknown
    going_count?: number
    capacity?: number
  }>`
    SELECT id, going_count, capacity FROM ${evRec} LIMIT 1
  `
  if (evErr || !event) {
    return
  }

  const [existing] = await asRoot(() =>
    surqlOne<{ status: string }>`
      SELECT status FROM attends WHERE in = ${meRec} AND out = ${evRec} LIMIT 1
    `
  )

  const requested = str(data.status)
  let targetStatus: RsvpStatus = 'going'
  if (validStatus(requested)) {
    targetStatus = requested
  } else if (existing?.status === 'going') {
    targetStatus = 'none'
  } else if (
    Number(event.capacity ?? 0) > 0 &&
    Number(event.going_count ?? 0) >= Number(event.capacity ?? 0)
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

  await asRoot(async () => {
    if (targetStatus === 'none') {
      await surql`DELETE attends WHERE in = ${meRec} AND out = ${evRec}`
    } else if (existing) {
      await surql`UPDATE attends SET status = ${targetStatus} WHERE in = ${meRec} AND out = ${evRec}`
    } else {
      await surql`RELATE ${meRec}->attends->${evRec} SET status = ${targetStatus}, plus_one = 0, show_card = true, note = '', reminder = true`
    }

    if (delta !== 0) {
      const nextGoing = Math.max(0, Number(event.going_count ?? 0) + delta)
      await surql`UPDATE ${evRec} SET going_count = ${nextGoing}`
    }
  })
}

export async function toggleSavedEvent({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  if (!eventId) {
    return
  }

  const evRec = recordId('event', eventId)
  const meRec = recordId('user', 'devon')

  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: unknown }>`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${evRec} LIMIT 1
    `
    if (existing) {
      await surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${evRec}`
      return
    }
    await surql`RELATE ${meRec}->bookmarked->${evRec}`
  })
}
