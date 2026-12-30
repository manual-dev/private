import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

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
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          title: string
          format: EventFormat
          topic: string
          starts_at?: string | Date
          duration_min: number
          host: RecordId
          city?: string | null
          venue?: string | null
          platform?: string | null
          capacity: number
          going_count: number
          price: string
          image: string
          description: string
          run_of_show?: RunSlot[]
          qa?: QaItem[]
        }>
      ]
    >(surql`
      SELECT
        id, title, format, topic, starts_at, duration_min, host,
        city, venue, platform, capacity, going_count, price, image,
        description, run_of_show, qa
      FROM ${new RecordId('event', cleanId)}
      LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  if (!row) return null
  return {
    id: idStr(row.id),
    title: row.title ?? '',
    format: row.format ?? 'virtual',
    topic: row.topic ?? 'community',
    start: row.starts_at
      ? new Date(String(row.starts_at)).toISOString()
      : '',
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
    runOfShow: Array.isArray(row.run_of_show) ? row.run_of_show : [],
    qa: Array.isArray(row.qa) ? row.qa : []
  }
}

export async function getEventHost(
  id: string
): Promise<DetailMember | null> {
  const cleanId = idStr(id)
  if (!cleanId) return null
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; name: string }>]>(surql`
      SELECT id, name FROM ${new RecordId('user', cleanId)} LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  return row ? { id: idStr(row.id), name: row.name } : null
}

export async function getEventRsvpStatus(
  eventId: string
): Promise<string | null> {
  const user = await getCurrentUser()
  if (!user) return null
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ status: string }>]>(surql`
      SELECT status FROM attends
      WHERE in = ${new RecordId('user', user.id)}
        AND out = ${new RecordId('event', idStr(eventId))}
      LIMIT 1
    `)
    .collect()
  return rows?.[0]?.status ?? null
}

export async function isEventSaved(
  eventId: string
): Promise<boolean> {
  const user = await getCurrentUser()
  if (!user) return false
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked
      WHERE in = ${new RecordId('user', user.id)}
        AND out = ${new RecordId('event', idStr(eventId))}
      LIMIT 1
    `)
    .collect()
  return Boolean(rows?.[0])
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

export async function submitEventQuestion({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  const text = str(data.text)
  if (!eventId || !text) return

  const db = await getSession()
  const evRec = new RecordId('event', eventId)
  const [rows] = await db
    .query<[Array<{ qa?: QaItem[] }>]>(surql`
      SELECT qa FROM ${evRec} LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  if (!row) return

  const qa = Array.isArray(row.qa) ? [...row.qa] : []
  const anon =
    data.anon === 'true' || data.anon === 'on' || data.anon === true
  qa.push({
    id: `q-${Date.now()}`,
    by: anon ? 'Anonymous attendee' : user.name,
    text: text.slice(0, 400),
    votes: 1,
    anon,
    createdAt: new Date().toISOString()
  })

  await db.query(surql`UPDATE ${evRec} SET qa = ${qa}`).collect()
}

export async function upvoteEventQuestion({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  const questionId = str(data.questionId)
  if (!eventId || !questionId) return

  const db = await getSession()
  const evRec = new RecordId('event', eventId)
  const [rows] = await db
    .query<[Array<{ qa?: QaItem[] }>]>(surql`
      SELECT qa FROM ${evRec} LIMIT 1
    `)
    .collect()
  const qa = Array.isArray(rows?.[0]?.qa) ? rows[0].qa : []
  const next = qa.map((item) =>
    item.id === questionId
      ? { ...item, votes: Number(item.votes) + 1 }
      : item
  )
  await db.query(surql`UPDATE ${evRec} SET qa = ${next}`).collect()
}
