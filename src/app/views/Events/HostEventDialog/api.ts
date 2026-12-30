import { asRoot, recordId, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

type EventFormat = 'virtual' | 'physical' | 'hybrid'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function validFormat(val: string): val is EventFormat {
  return val === 'virtual' || val === 'physical' || val === 'hybrid'
}

function safeStreamUrl(raw: string): string | null {
  if (!raw) {
    return null
  }
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export async function createEvent({
  data
}: ActionContext): Promise<void> {
  const title = str(data.title).slice(0, 120)
  if (!title) {
    return
  }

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
  const startIso = Number.isNaN(parsedDate.getTime())
    ? '2026-12-28T16:00:00.000Z'
    : parsedDate.toISOString()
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
    format === 'virtual' ? null : str(data.city) || 'Tbilisi'
  const venue =
    format === 'virtual' ? null : str(data.venue) || 'Community Hall'
  const platform =
    format === 'physical'
      ? null
      : str(data.platform) || 'Tempo Live Room'
  const streamUrl =
    format === 'physical' ? null : safeStreamUrl(str(data.streamUrl))
  const rawAccess = data.access
  let accessList: string[] = ['captions']
  if (Array.isArray(rawAccess)) {
    accessList = rawAccess.filter(
      (x): x is string => typeof x === 'string'
    )
  } else if (typeof rawAccess === 'string' && rawAccess) {
    accessList = [rawAccess]
  }

  const evRec = recordId('event', id)
  const hostRec = recordId('user', 'maya')
  await asRoot(async () => {
    await surql`
      CREATE ${evRec} CONTENT {
        title: ${title},
        format: ${format},
        topic: ${topic},
        start_iso: ${startIso},
        duration_min: ${durationMin},
        host: ${hostRec},
        host_id: 'maya',
        city: ${city},
        venue: ${venue},
        platform: ${platform},
        stream_url: ${streamUrl},
        capacity: ${capacity},
        going_count: 1,
        private_count: 0,
        listed_guests: [],
        price: ${price},
        access: ${accessList},
        access_json: ${JSON.stringify(accessList)},
        image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=82',
        desc: ${desc},
        description: ${desc},
        run_of_show: [],
        run_of_show_json: '[]',
        qa: [],
        qa_json: '[]'
      }
    `
    await surql`RELATE ${hostRec}->hosted->${evRec}`
    await surql`RELATE ${hostRec}->attends->${evRec} SET status = 'host'`
  })
}
