import { RecordId, and, getOrm, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { toMs } from '../../../lib/format.ts'

import type { UserSummary } from '#db'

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

export type DetailMember = Pick<UserSummary, 'id' | 'name'>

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
    if (idx === -1) continue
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
  const cleanId = idStr(id)
  if (!cleanId) return null
  const evRec = new RecordId('event', cleanId)
  const db = await getOrm()
  const [[row], qaRows, users] = await db.batch(
    db.select(evRec),
    db
      .select('event_question')
      .where((q) => q.event.eq(evRec))
      .orderBy('upvotes', 'DESC')
      .orderBy('created_at', 'ASC'),
    db.select('user').return((u) => ({ id: u.id, name: u.name }))
  )
  if (!row) return null
  const userNames = new Map(users.map((u) => [idStr(u.id), u.name]))
  const startMs = toMs(row.starts_at)

  return {
    id: idStr(row.id),
    title: row.title ?? '',
    format:
      row.format === 'physical' || row.format === 'hybrid'
        ? row.format
        : 'virtual',
    topic: row.topic ?? 'community',
    start: startMs > 0 ? new Date(startMs).toISOString() : '',
    durationMin: Number(row.duration_min ?? 60),
    hostId: idStr(row.host),
    city: row.city ?? undefined,
    venue: row.venue ?? undefined,
    platform: row.platform ?? undefined,
    capacity: Number(row.capacity ?? 0),
    goingCount: Number(row.going_count ?? 0),
    price: row.price ?? 'Free',
    image: row.image ?? '',
    desc: row.description ?? '',
    runOfShow: Array.isArray(row.run_of_show)
      ? (row.run_of_show as RunSlot[])
      : [],
    qa: qaRows.map((q) => {
      const qMs = toMs(q.created_at)
      return {
        id: idStr(q.id),
        by: userNames.get(idStr(q.author)) ?? 'Member',
        text: q.body ?? '',
        votes: Number(q.upvotes ?? 0),
        anon: false,
        createdAt: qMs > 0 ? new Date(qMs).toISOString() : ''
      }
    })
  }
}

export async function getEventHost(
  id: string
): Promise<DetailMember | null> {
  const cleanId = idStr(id)
  if (!cleanId) return null
  const db = await getOrm()
  const [row] = await db
    .select(new RecordId('user', cleanId))
    .return((u) => ({ id: u.id, name: u.name }))
  return row ? { id: idStr(row.id), name: row.name } : null
}

export async function getEventRsvpStatus(
  eventId: string
): Promise<string | null> {
  const user = await getCurrentUser()
  if (!user) return null
  const db = await getOrm()
  const [row] = await db
    .select('attends')
    .where((e) =>
      and(
        e.in.eq(new RecordId('user', user.id)),
        e.out.eq(new RecordId('event', idStr(eventId)))
      )
    )
    .limit(1)
    .return((e) => ({ status: e.status }))
  return row?.status ?? null
}

export async function isEventSaved(
  eventId: string
): Promise<boolean> {
  const user = await getCurrentUser()
  if (!user) return false
  const db = await getOrm()
  const [row] = await db
    .select('bookmarked')
    .where((e) =>
      and(
        e.in.eq(new RecordId('user', user.id)),
        e.out.eq(new RecordId('event', idStr(eventId)) as never)
      )
    )
    .limit(1)
    .return((e) => ({ id: e.id }))
  return Boolean(row)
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

export async function submitEventQuestion({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  const text = str(data.text).slice(0, 400)
  if (!eventId || !text) return

  const db = await getOrm()
  await db.create('event_question').set({
    event: new RecordId('event', eventId),
    author: new RecordId('user', user.id),
    body: text,
    upvotes: 0,
    created_at: new Date()
  })
}

export async function upvoteEventQuestion({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const questionId = idStr(str(data.questionId))
  if (!questionId) return

  await toggleUserEdge(
    'voted',
    user.id,
    new RecordId('event_question', questionId)
  )
}
