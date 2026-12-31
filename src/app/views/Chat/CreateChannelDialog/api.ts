import { RecordId, getOrm } from '#db'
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

  const db = await getOrm()
  const chRec = new RecordId('chat_channel', id)
  const [[existing], [lastOrder]] = await db.batch(
    db.select(chRec).return((c) => ({ id: c.id })),
    db
      .select('chat_channel')
      .orderBy('sort_order', 'DESC')
      .limit(1)
      .return((c) => ({ sort_order: c.sort_order }))
  )

  if (!existing) {
    const nextOrder = Number(lastOrder?.sort_order ?? 0) + 1
    await db.create('chat_channel', id).set({
      slug: id,
      kind: 'channel',
      name: id,
      topic: topic || 'New channel',
      live_huddle_count: 0,
      date_label: 'Today',
      sort_order: nextOrder,
      created_at: new Date()
    })
  }

  return new Response(null, {
    status: 303,
    headers: { Location: `/chat/${encodeURIComponent(id)}` }
  })
}
