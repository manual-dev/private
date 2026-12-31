import {
  RecordId,
  and,
  getOrm,
  getUserEdgeTargetIds,
  idStr,
  toggleUserEdge
} from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { UserSummary } from '#db'
import type { ActionContext } from '../../../../framework/jsx.ts'

export type EventFormat = 'virtual' | 'physical' | 'hybrid'
export type RsvpStatus = 'going' | 'maybe' | 'waitlist' | 'none'

export type AgendaMember = Pick<UserSummary, 'id' | 'name'>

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
  const db = await getOrm()
  const rows = await db
    .select('user')
    .return((u) => ({ id: u.id, name: u.name }))
  const out: Record<string, AgendaMember> = {}
  for (const row of rows) {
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
  const db = await getOrm()
  const rows = await db
    .select('attends')
    .where((e) => e.in.eq(new RecordId('user', user.id)))
    .return((e) => ({ out: e.out, status: e.status }))
  const out: Record<string, AgendaRsvp> = {}
  for (const row of rows) {
    out[idStr(row.out)] = { status: row.status as RsvpStatus }
  }
  return out
}

export async function listAgendaSavedIds(): Promise<string[]> {
  const user = await getCurrentUser()
  if (!user) return []
  const ids = await getUserEdgeTargetIds('bookmarked', user.id, 'event')
  return [...ids]
}

export async function toggleEventRsvp({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  if (!eventId) return

  const db = await getOrm()
  const evRec = new RecordId('event', eventId)
  const meRec = new RecordId('user', user.id)

  const [[event], [existing]] = await db.batch(
    db.select(evRec).return((e) => ({
      id: e.id,
      going_count: e.going_count,
      capacity: e.capacity
    })),
    db
      .select('attends')
      .where((e) => and(e.in.eq(meRec), e.out.eq(evRec)))
      .limit(1)
      .return((e) => ({ status: e.status }))
  )
  if (!event) return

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
      .delete('attends')
      .where((e) => and(e.in.eq(meRec), e.out.eq(evRec)))
  } else if (existing) {
    await db
      .update('attends')
      .where((e) => and(e.in.eq(meRec), e.out.eq(evRec)))
      .set({ status: targetStatus })
  } else {
    await db.relate('attends', meRec, evRec).set({
      status: targetStatus,
      plus_one: 0,
      show_card: true,
      note: '',
      reminder: true,
      created_at: new Date()
    })
  }
}

export async function toggleSavedEvent({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  if (!eventId) return

  await toggleUserEdge('bookmarked', user.id, new RecordId('event', eventId))
}
