import { asRoot, rawId, recordId, surql, surqlOne } from '#database'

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
  const [row, err] = await surqlOne<Record<string, unknown>>`
    SELECT
      id, title, format, topic, start_iso, starts_at, duration_min, host, host_id,
      city, venue, platform, capacity, going_count, price, image, desc, description,
      run_of_show, run_of_show_json, qa, qa_json
    FROM ${recordId('event', id)}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  if (!row) {
    return null
  }
  return {
    id: rawId(row.id),
    title: String(row.title ?? ''),
    format: (row.format as EventFormat) ?? 'virtual',
    topic: String(row.topic ?? 'community'),
    start: String(row.start_iso ?? (row.starts_at ? new Date(Number(row.starts_at) * 1000).toISOString() : '')),
    durationMin: Number(row.duration_min ?? 60),
    hostId: rawId(row.host ?? row.host_id),
    city: row.city ? String(row.city) : undefined,
    venue: row.venue ? String(row.venue) : undefined,
    platform: row.platform ? String(row.platform) : undefined,
    capacity: Number(row.capacity ?? 0),
    goingCount: Number(row.going_count ?? 0),
    price: String(row.price ?? 'Free'),
    image: String(row.image ?? ''),
    desc: String(row.desc ?? row.description ?? ''),
    runOfShow: Array.isArray(row.run_of_show)
      ? (row.run_of_show as RunSlot[])
      : parseJson<RunSlot[]>(String(row.run_of_show_json ?? '[]'), []),
    qa: Array.isArray(row.qa)
      ? (row.qa as QaItem[])
      : parseJson<QaItem[]>(String(row.qa_json ?? '[]'), [])
  }
}

export async function getEventHost(
  id: string
): Promise<DetailMember | null> {
  const [row, err] = await surqlOne<{ id: unknown; name: string }>`
    SELECT id, name FROM ${recordId('user', id)} LIMIT 1
  `
  if (err) {
    throw err
  }
  return row ? { id: rawId(row.id), name: row.name } : null
}

export async function getEventRsvpStatus(
  eventId: string
): Promise<string | null> {
  const [row, err] = await asRoot(() =>
    surqlOne<{ status: string }>`
      SELECT status FROM attends WHERE out = ${recordId('event', eventId)} LIMIT 1
    `
  )
  if (err) {
    throw err
  }
  return row?.status ?? null
}

export async function isEventSaved(
  eventId: string
): Promise<boolean> {
  const [row, err] = await asRoot(() =>
    surqlOne<{ id: unknown }>`
      SELECT id FROM bookmarked WHERE out = ${recordId('event', eventId)} LIMIT 1
    `
  )
  if (err) {
    throw err
  }
  return Boolean(row)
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

export async function submitEventQuestion({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  const text = str(data.text)
  if (!eventId || !text) {
    return
  }

  const evRec = recordId('event', eventId)
  const [row, err] = await surqlOne<{ qa?: QaItem[]; qa_json?: string }>`
    SELECT qa, qa_json FROM ${evRec} LIMIT 1
  `
  if (err || !row) {
    return
  }

  const qa = Array.isArray(row.qa)
    ? [...row.qa]
    : parseJson<QaItem[]>(row.qa_json ?? '[]', [])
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

  await asRoot(() =>
    surql`UPDATE ${evRec} SET qa = ${qa}, qa_json = ${JSON.stringify(qa)}`
  )
}

export async function upvoteEventQuestion({
  data
}: ActionContext): Promise<void> {
  const eventId = str(data.eventId)
  const questionId = str(data.questionId)
  if (!eventId || !questionId) {
    return
  }

  const evRec = recordId('event', eventId)
  const [row, err] = await surqlOne<{ qa?: QaItem[]; qa_json?: string }>`
    SELECT qa, qa_json FROM ${evRec} LIMIT 1
  `
  if (err || !row) {
    return
  }

  const qa = Array.isArray(row.qa)
    ? row.qa
    : parseJson<QaItem[]>(row.qa_json ?? '[]', [])

  const next = qa.map((item) =>
    item.id === questionId
      ? { ...item, votes: Number(item.votes) + 1 }
      : item
  )

  await asRoot(() =>
    surql`UPDATE ${evRec} SET qa = ${next}, qa_json = ${JSON.stringify(next)}`
  )
}
