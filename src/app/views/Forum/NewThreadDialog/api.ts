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

  const preview =
    body
      .split(LINE_SPLIT_RE)
      .map((line) => line.trim())
      .find(Boolean)
      ?.slice(0, 120) ?? title
  const readMin = Math.max(1, Math.ceil(body.split(/\s+/).length / 200))

  const db = await getSession()
  const [boardRows, countRows] = await db
    .query<
      [Array<{ id: RecordId }>, Array<{ count: number }>]
    >(surql`
      SELECT id FROM forum_board WHERE slug = ${channel} LIMIT 1;
      SELECT count() AS count FROM forum_thread GROUP ALL;
    `)
    .collect()
  const boardRec = boardRows?.[0]?.id ?? new RecordId('forum_board', channel)
  const nextSeq = 1497 + Number(countRows?.[0]?.count ?? 0)
  const num = `#${nextSeq}`
  const authorRec = new RecordId('user', user.id)

  const created = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      LET $t = (CREATE forum_thread CONTENT {
        num: ${num},
        board: ${boardRec},
        kind: ${kind},
        title: ${title},
        body: ${body},
        preview: ${preview},
        author: ${authorRec},
        read_min: ${readMin},
        code_filename: ${codeFile || undefined},
        code_language: ${codeFile ? 'text' : undefined},
        code_body: ${codeBody || undefined},
        created_at: time::now(),
        updated_at: time::now()
      })[0];
      RELATE ${authorRec}->subscribes->$t.id;
      RELATE ${authorRec}->voted->$t.id;
      RETURN $t.id;
    `)
    .collect()

  const createdId = created[created.length - 1]
  const id = createdId ? idStr(String(createdId)) : ''

  return new Response(null, {
    status: 303,
    headers: {
      Location: id ? `/forum/${encodeURIComponent(id)}` : '/forum'
    }
  })
}
