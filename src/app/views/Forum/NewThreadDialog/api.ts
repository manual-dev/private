import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

const LINE_SPLIT_RE = /\r?\n/

export interface ChannelOption {
  id: string
  label: string
}

export async function listWritableForumChannels(): Promise<
  ChannelOption[]
> {
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; slug?: string; name?: string }>]>(surql`
      SELECT id, slug, name
      FROM forum_board
      WHERE slug != 'all'
      ORDER BY sort_order ASC
    `)
    .collect()

  return (rows ?? []).map((r) => ({
    id: r.slug ?? idStr(r.id),
    label: r.name ?? idStr(r.id)
  }))
}

export async function createThread({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login?next=/forum' }
    })
  }

  const channel =
    typeof data.channel === 'string' ? idStr(data.channel.trim()) : 'general'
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
  const readMin = Math.max(1, Math.ceil(body.split(/\s+/).length / 200))

  const db = await getSession()
  const [countRows] = await db
    .query<[Array<{ count: number }>]>(surql`
      SELECT count() AS count FROM forum_thread GROUP ALL
    `)
    .collect()
  const nextSeq = 1497 + Number(countRows?.[0]?.count ?? 0)
  const id = `t_${nextSeq}_${Date.now().toString(36).slice(-3)}`
  const num = `#${nextSeq}`

  const threadRec = new RecordId('forum_thread', id)
  const boardRec = new RecordId('forum_board', channel)
  const authorRec = new RecordId('user', user.id)

  await db
    .query(surql`
      CREATE ${threadRec} CONTENT {
        num: ${num},
        board: ${boardRec},
        kind: ${kind},
        title: ${title},
        body: ${body},
        preview: ${preview},
        author: ${authorRec},
        views: 1,
        read_min: ${readMin},
        pinned: false,
        locked: false,
        solved: false,
        votes: 0,
        reply_count: 0,
        paragraphs: ${paragraphs},
        code_filename: ${codeFile || undefined},
        code_language: ${codeFile ? 'text' : undefined},
        code_body: ${codeBody || undefined},
        created_at: time::now(),
        updated_at: time::now()
      };
      RELATE ${authorRec}->subscribes->${threadRec};
      RELATE ${authorRec}->voted->${threadRec};
    `)
    .collect()

  return new Response(null, {
    status: 303,
    headers: { Location: `/forum/${encodeURIComponent(id)}` }
  })
}
