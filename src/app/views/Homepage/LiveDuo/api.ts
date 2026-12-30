import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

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

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function getLiveDuoData(): Promise<LiveDuoData> {
  const user = await getCurrentUser()
  const meRec = new RecordId('user', user?.id ?? '__guest__')
  const db = await getSession()

  const [roomRows, eventRows] = await db
    .query<
      [
        Array<{
          id: RecordId
          name?: string
          description?: string
          thumb?: string
          viewers?: string[]
          quiet_count?: number
        }>,
        Array<{
          id: RecordId
          title?: string
          description?: string
          image?: string
          starts_at?: string | Date
        }>
      ]
    >(surql`
      SELECT id, name, description, thumb, viewers, quiet_count
      FROM hangout_room
      WHERE status = 'live'
      LIMIT 1;
      SELECT id, title, description, image, starts_at
      FROM event
      ORDER BY starts_at ASC
      LIMIT 1;
    `)
    .collect()

  const r = roomRows?.[0]
  const room = r
    ? {
        id: idStr(r.id),
        name: r.name ?? '',
        desc: r.description ?? '',
        thumb: r.thumb ?? '',
        viewerCount:
          (Array.isArray(r.viewers) ? r.viewers.length : 0) +
          Number(r.quiet_count ?? 0)
      }
    : null

  const e = eventRows?.[0]
  let going = false
  if (e && user) {
    const [rsvpRows] = await db
      .query<[Array<{ status?: string }>]>(surql`
        SELECT status FROM attends WHERE in = ${meRec} AND out = ${e.id} LIMIT 1
      `)
      .collect()
    going = rsvpRows?.[0]?.status === 'going'
  }

  const event = e
    ? {
        id: idStr(e.id),
        title: e.title ?? '',
        desc: e.description ?? '',
        image: e.image ?? '',
        startIso: e.starts_at
          ? new Date(String(e.starts_at)).toISOString()
          : '',
        going
      }
    : null

  return { room, event }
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

  let targetStatus = 'going'
  if (existing?.status === 'going') {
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
