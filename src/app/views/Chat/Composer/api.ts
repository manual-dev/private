import { asRoot, rawId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

export async function getComposerConv(convId: string): Promise<{
  id: string
  name: string
  typingText: string | null
} | null> {
  const [row, err] = await surqlOne<{
    id: string
    name: string
    typing_text?: string | null
  }>`
    SELECT id, name, typing_text FROM type::record('chat_channel', ${convId})
  `
  if (err) {
    throw err
  }
  if (!row) {
    return null
  }
  return {
    id: rawId(row.id),
    name: row.name,
    typingText: row.typing_text ?? null
  }
}

function safeMediaUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    return null
  }
  return null
}

export async function sendChatMessage({
  data
}: ActionContext): Promise<void> {
  const convId =
    typeof data.convId === 'string' ? data.convId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  const isDecision =
    data.isDecision === 'true' || data.isDecision === '1'
  const rawMediaUrl =
    typeof data.mediaUrl === 'string' ? data.mediaUrl.trim() : ''
  const rawMediaCaption =
    typeof data.mediaCaption === 'string'
      ? data.mediaCaption.trim()
      : ''
  const validMediaUrl = rawMediaUrl ? safeMediaUrl(rawMediaUrl) : null
  const mediaJson = validMediaUrl
    ? JSON.stringify([
        {
          url: validMediaUrl,
          alt: rawMediaCaption || 'Attached image',
          caption: rawMediaCaption || ''
        }
      ])
    : null

  if (!convId || (!text && !validMediaUrl)) {
    return
  }

  await asRoot(async () => {
    const [rows] = await surql<{ sort_order?: number }>`
      SELECT sort_order FROM chat_message
      WHERE channel = type::record('chat_channel', ${convId})
      ORDER BY sort_order DESC
      LIMIT 1
    `
    const sortOrder = (rows?.[0]?.sort_order ?? 0) + 1
    const id = `m-${Date.now().toString(36)}`

    await surql`
      CREATE type::record('chat_message', ${id}) CONTENT {
        channel: type::record('chat_channel', ${convId}),
        author: type::record('user', ${CHAT_CURRENT_USER_ID}),
        time_label: 'Just now',
        sort_order: ${sortOrder},
        body: ${text},
        text: ${text},
        kind: ${isDecision ? 'decision' : 'default'},
        decision_status: ${isDecision ? 'Open' : null},
        pinned: ${isDecision},
        bookmarked: false,
        media_json: ${mediaJson},
        created_at: time::unix(time::now())
      };
      RELATE type::record('user', ${CHAT_CURRENT_USER_ID})->authored->type::record('chat_message', ${id});
    `
  })
}
