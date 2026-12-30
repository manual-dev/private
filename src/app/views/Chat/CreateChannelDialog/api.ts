import { RecordId, getSession, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function slugifyChannelName(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9-\s]/g, '')
    .replaceAll(/\s+/g, '-')
    .replaceAll(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function createChannel({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login?next=/chat' }
    })
  }

  const rawName =
    typeof data.name === 'string' ? data.name.trim() : ''
  const topic =
    typeof data.topic === 'string' ? data.topic.trim() : ''
  const id = slugifyChannelName(rawName)
  if (!id) {
    return new Response(null, { status: 400 })
  }

  const db = await getSession()
  const chRec = new RecordId('chat_channel', id)
  const [existingRows, orderRows] = await db
    .query<[Array<{ id: RecordId }>, Array<{ sort_order?: number }>]>(surql`
      SELECT id FROM ${chRec} LIMIT 1;
      SELECT sort_order FROM chat_channel ORDER BY sort_order DESC LIMIT 1;
    `)
    .collect()

  if (!existingRows?.[0]) {
    const nextOrder = Number(orderRows?.[0]?.sort_order ?? 0) + 1
    await db
      .query(surql`
        CREATE ${chRec} CONTENT {
          slug: ${id},
          kind: 'channel',
          name: ${id},
          topic: ${topic || 'New channel'},
          live_huddle_count: 0,
          date_label: 'Today',
          sort_order: ${nextOrder},
          created_at: time::now()
        }
      `)
      .collect()
  }

  return new Response(null, {
    status: 303,
    headers: { Location: `/chat/${encodeURIComponent(id)}` }
  })
}
