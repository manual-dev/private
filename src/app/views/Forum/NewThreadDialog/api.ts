import { rawId, recordId, surql, surqlOne } from '#database'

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
  const [rows, err] = await surql<{
    id: string
    slug?: string
    name?: string
    label?: string
  }>`
    SELECT id, slug, name, label
    FROM forum_board
    WHERE id != forum_board:all
    ORDER BY sort_order ASC
  `

  if (err) {
    throw err
  }

  return rows.map((r) => ({
    id: r.slug ?? rawId(r.id),
    label: r.name ?? r.label ?? rawId(r.id)
  }))
}

export async function createThread({
  data
}: ActionContext): Promise<Response> {
  const channel =
    typeof data.channel === 'string' ? data.channel.trim() : 'general'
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

  const [countRow] = await surqlOne<{ count: number }>`
    SELECT count() FROM forum_thread GROUP ALL
  `
  const nextSeq = 1497 + (countRow?.count ?? 0)
  const id = `t_${nextSeq}_${Date.now().toString(36).slice(-3)}`
  const num = `#${nextSeq}`

  const threadRec = recordId('forum_thread', id)
  const boardRec = recordId('forum_board', channel)
  const authorRec = recordId('user', CURRENT_USER_ID)

  await surql`
    CREATE ${threadRec} CONTENT {
      num: ${num},
      board: ${boardRec},
      kind: ${kind},
      title: ${title},
      body: ${body},
      preview: ${preview},
      author: ${authorRec},
      time_label: 'Just now',
      updated_label: 'Updated just now',
      created_label: 'Just now',
      created_at: ${nowSec},
      views: 1,
      read_time: '1 min',
      pinned: false,
      locked: false,
      solved: false,
      unread: false,
      saved: false,
      watching: true,
      votes: 1,
      upvoted: true,
      paragraphs: ${paragraphs},
      code_filename: ${codeFile || null},
      code_language: ${codeFile ? 'text' : null},
      code_body: ${codeBody || null}
    };
    RELATE ${authorRec}->authored->${threadRec};
    RELATE ${authorRec}->subscribes->${threadRec};
  `

  return new Response(null, {
    status: 303,
    headers: { Location: `/forum/${encodeURIComponent(id)}` }
  })
}
