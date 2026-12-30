import { asRoot, rawId, recordId, surql, surqlOne } from '#database'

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
    surql<Record<string, unknown>>`
      SELECT id, name, title, desc, thumb, viewers, viewers_json, quiet_count
      FROM hangout_room
      WHERE status = 'live'
      LIMIT 1
    `,
    surql<Record<string, unknown>>`
      SELECT id, title, desc, description, image, start_iso
      FROM event
      ORDER BY start_iso ASC
      LIMIT 1
    `
  ])

  const r = roomRows[0]
  const room = r
    ? {
        id: rawId(r.id),
        name: String(r.name ?? r.title ?? ''),
        desc: String(r.desc ?? ''),
        thumb: String(r.thumb ?? ''),
        viewerCount:
          (Array.isArray(r.viewers)
            ? r.viewers.length
            : parseJsonArray(String(r.viewers_json ?? '[]')).length) +
          Number(r.quiet_count ?? 0)
      }
    : null

  const e = eventRows[0]
  let going = false
  if (e) {
    const [rsvp] = await asRoot(() =>
      surqlOne<{ status: string }>`
        SELECT status FROM attends WHERE out = ${recordId('event', rawId(e.id))} LIMIT 1
      `
    )
    going = rsvp?.status === 'going'
  }

  const event = e
    ? {
        id: rawId(e.id),
        title: String(e.title ?? ''),
        desc: String(e.desc ?? e.description ?? ''),
        image: String(e.image ?? ''),
        startIso: String(e.start_iso ?? ''),
        going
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

  let targetStatus = 'going'
  if (existing?.status === 'going') {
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
