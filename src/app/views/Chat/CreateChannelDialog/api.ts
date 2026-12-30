import { sql } from '#database'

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

  const [rows] = await sql<{ max_order: number }>`
    SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_conversations
  `
  await sql`
    INSERT OR IGNORE INTO chat_conversations (id, kind, name, topic, unread, date_label, sort_order)
    VALUES (${id}, 'channel', ${id}, ${topic || 'New channel'}, 0, 'Today', ${(rows?.[0]?.max_order ?? 0) + 1})
  `

  return new Response(null, {
    status: 303,
    headers: { Location: `/chat/${encodeURIComponent(id)}` }
  })
}
