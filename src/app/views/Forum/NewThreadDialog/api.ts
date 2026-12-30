import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const LINE_SPLIT_RE = /\r?\n/
const CURRENT_USER_ID = 'nina'

export interface ChannelOption {
  id: string
  label: string
}

export async function listWritableForumChannels(): Promise<
  ChannelOption[]
> {
  const [rows, err] = await sql<ChannelOption>`
    SELECT id, label
    FROM forum_channels
    WHERE id != 'all'
    ORDER BY sort_order ASC
  `

  if (err) {
    throw err
  }

  return rows
}

export async function createThread({
  data
}: ActionContext): Promise<Response> {
  const channel =
    typeof data.channel === 'string' ? data.channel.trim() : 'design'
  const kind =
    data.kind === 'question' ||
    data.kind === 'rfc' ||
    data.kind === 'release'
      ? data.kind
      : 'discussion'
  const title =
    typeof data.title === 'string' ? data.title.trim() : ''
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  const codeFile =
    typeof data.codeFile === 'string' ? data.codeFile.trim() : ''
  const codeBody =
    typeof data.codeBody === 'string' ? data.codeBody.trim() : ''

  if (!title || !body) {
    return new Response(null, { status: 400 })
  }

  const paragraphs = body
    .split(LINE_SPLIT_RE)
    .map((line) => line.trim())
    .filter(Boolean)
  const preview = paragraphs[0]?.slice(0, 120) ?? title
  const nowSec = Math.floor(Date.now() / 1000)

  const [countRows] = await sql<{ max_num: number }>`
    SELECT COUNT(*) AS max_num FROM forum_threads
  `
  const nextSeq = 1497 + (countRows?.[0]?.max_num ?? 0)
  const id = `t-${nextSeq}-${Date.now().toString(36).slice(-3)}`
  const num = `#${nextSeq}`

  await sql`
    INSERT INTO forum_threads (
      id, num, channel_id, kind, title, preview, author_id,
      time_label, updated_label, created_label, created_at,
      views, read_time, pinned, solved, unread, saved, watching, votes, upvoted,
      op_paragraphs_json, code_filename, code_language, code_body
    ) VALUES (
      ${id}, ${num}, ${channel}, ${kind}, ${title}, ${preview}, ${CURRENT_USER_ID},
      'Just now', 'Updated just now', 'Just now', ${nowSec},
      '1', '1 min', 0, 0, 0, 0, 1, 1, 1,
      ${JSON.stringify(paragraphs)},
      ${codeFile || null}, ${codeFile ? 'text' : null}, ${codeBody || null}
    )
  `

  return new Response(null, {
    status: 303,
    headers: { Location: `/forum/${encodeURIComponent(id)}` }
  })
}
