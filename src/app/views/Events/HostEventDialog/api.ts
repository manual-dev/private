import { RecordId, getSession, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

type EventFormat = 'virtual' | 'physical' | 'hybrid'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function validFormat(val: string): val is EventFormat {
  return val === 'virtual' || val === 'physical' || val === 'hybrid'
}

export async function createEvent({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const title = str(data.title).slice(0, 120)
  if (!title) return

  const id = `ev-${Date.now()}`
  const rawFormat = str(data.format)
  const format: EventFormat = validFormat(rawFormat)
    ? rawFormat
    : 'virtual'
  const topic = str(data.topic) || 'design'
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(str(data.date))
    ? str(data.date)
    : '2026-12-28'
  const timeStr = /^\d{2}:\d{2}$/.test(str(data.time))
    ? str(data.time)
    : '16:00'
  const parsedDate = new Date(`${dateStr}T${timeStr}:00Z`)
  const startsAt = Number.isNaN(parsedDate.getTime())
    ? new Date('2026-12-28T16:00:00.000Z')
    : parsedDate
  const durationMin = Math.max(
    15,
    Math.min(480, Number(data.durationMin ?? 90) || 90)
  )
  const capacity = Math.max(
    0,
    Math.min(2000, Number(data.capacity ?? 40) || 0)
  )
  const price = str(data.price).slice(0, 40) || 'Free'
  const desc =
    str(data.desc).slice(0, 600) || 'A community gathering on Tempo.'
  const city =
    format === 'virtual' ? undefined : str(data.city) || 'Tbilisi'
  const venue =
    format === 'virtual'
      ? undefined
      : str(data.venue) || 'Community Hall'
  const platform =
    format === 'physical'
      ? undefined
      : str(data.platform) || 'Tempo Live Room'
  const rawAccess = data.access
  let accessList: string[] = ['captions']
  if (Array.isArray(rawAccess)) {
    accessList = rawAccess.filter(
      (x): x is string => typeof x === 'string'
    )
  } else if (typeof rawAccess === 'string' && rawAccess) {
    accessList = [rawAccess]
  }

  const db = await getSession()
  const evRec = new RecordId('event', id)
  const hostRec = new RecordId('user', user.id)
  await db
    .query(surql`
      CREATE ${evRec} CONTENT {
        title: ${title},
        format: ${format},
        topic: ${topic},
        starts_at: ${startsAt},
        duration_min: ${durationMin},
        host: ${hostRec},
        city: ${city},
        venue: ${venue},
        platform: ${platform},
        capacity: ${capacity},
        going_count: 0,
        price: ${price},
        access: ${accessList},
        image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=82',
        description: ${desc},
        run_of_show: [],
        qa: [],
        created_at: time::now()
      };
      RELATE ${hostRec}->attends->${evRec} SET status = 'going', reminder = true;
    `)
    .collect()
}
