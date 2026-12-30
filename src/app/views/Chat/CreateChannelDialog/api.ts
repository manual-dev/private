import { asRoot, surql, surqlOne } from '#database'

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
  const rawName =
    typeof data.name === 'string' ? data.name.trim() : ''
  const topic =
    typeof data.topic === 'string' ? data.topic.trim() : ''
  const id = slugifyChannelName(rawName)
  if (!id) {
    return new Response(null, { status: 400 })
  }

  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: string }>`
      SELECT id FROM type::record('chat_channel', ${id})
    `
    if (existing) {
      return
    }
    const [rows] = await surql<{ sort_order?: number }>`
      SELECT sort_order FROM chat_channel ORDER BY sort_order DESC LIMIT 1
    `
    const nextOrder = (rows?.[0]?.sort_order ?? 0) + 1
    await surql`
      CREATE type::record('chat_channel', ${id}) CONTENT {
        slug: ${id},
        kind: 'channel',
        name: ${id},
        topic: ${topic || 'New channel'},
        unread: 0,
        date_label: 'Today',
        sort_order: ${nextOrder}
      }
    `
  })

  return new Response(null, {
    status: 303,
    headers: { Location: `/chat/${encodeURIComponent(id)}` }
  })
}
