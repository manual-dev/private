import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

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
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; name: string }>]>(surql`
      SELECT id, name FROM user
    `)
    .collect()
  const out: Record<string, AgendaMember> = {}
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    out[id] = { id, name: row.name }
  }
  return out
}

export async function listAgendaRsvps(): Promise<
  Record<string, AgendaRsvp>
> {
  const user = await getCurrentUser()
  if (!user) return {}
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId; status: string }>]>(surql`
      SELECT out, status FROM attends
      WHERE in = ${new RecordId('user', user.id)} AND record::tb(out) = 'event'
    `)
    .collect()
  const out: Record<string, AgendaRsvp> = {}
  for (const row of rows ?? []) {
    out[idStr(row.out)] = { status: row.status as RsvpStatus }
  }
  return out
}

export async function listAgendaSavedIds(): Promise<string[]> {
  const user = await getCurrentUser()
  if (!user) return []
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId }>]>(surql`
      SELECT out FROM bookmarked
      WHERE in = ${new RecordId('user', user.id)} AND record::tb(out) = 'event'
    `)
    .collect()
  return (rows ?? []).map((r) => idStr(r.out))
}

export async function toggleEventRsvp({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  if (!eventId) return

  const db = await getSession()
  const evRec = new RecordId('event', eventId)
  const meRec = new RecordId('user', user.id)

  const [evRows, existingRows] = await db
    .query<
      [
        Array<{ id: RecordId; going_count?: number; capacity?: number }>,
        Array<{ status: string }>
      ]
    >(surql`
      SELECT id, going_count, capacity FROM ${evRec} LIMIT 1;
      SELECT status FROM attends WHERE in = ${meRec} AND out = ${evRec} LIMIT 1;
    `)
    .collect()

  const event = evRows?.[0]
  if (!event) return
  const existing = existingRows?.[0]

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

  if (targetStatus === 'none') {
    await db
      .query(surql`DELETE attends WHERE in = ${meRec} AND out = ${evRec}`)
      .collect()
  } else if (existing) {
    await db
      .query(surql`UPDATE attends SET status = ${targetStatus} WHERE in = ${meRec} AND out = ${evRec}`)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${meRec}->attends->${evRec}
        SET status = ${targetStatus}, plus_one = 0, show_card = true, note = '', reminder = true
      `)
      .collect()
  }
}

export async function toggleSavedEvent({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  if (!eventId) return

  const db = await getSession()
  const evRec = new RecordId('event', eventId)
  const meRec = new RecordId('user', user.id)
  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${evRec} LIMIT 1
    `)
    .collect()
  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${evRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${meRec}->bookmarked->${evRec}`)
      .collect()
  }
}
