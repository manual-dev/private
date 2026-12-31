import { getSession, idStr, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface ChannelOption {
  id: string
  label: string
}

export async function listWritableForumChannels(): Promise<
  ChannelOption[]
> {
  const db = await getSession()
  const [rows] = await db
    .query<[ChannelOption[]]>(surql`
      SELECT slug ?? record::id(id) AS id, name AS label
      FROM forum_board
      WHERE slug != 'all'
      ORDER BY sort_order ASC
    `)
    .collect()
  return rows ?? []
}

export async function createThread({
  data
}: ActionContext): Promise<Response> {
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

  const db = await getSession()
  const results = await db
    .query<Array<string | null>>(surql`
      LET $board = (SELECT VALUE id FROM forum_board WHERE slug = ${channel} OR record::id(id) = ${channel} LIMIT 1)[0];
      LET $num = string::concat('#', <string> (1497 + ((SELECT VALUE count() FROM forum_thread GROUP ALL)[0] ?? 0)));
      LET $t = (CREATE forum_thread CONTENT {
        num: $num,
        board: $board,
        kind: ${kind},
        title: ${title},
        body: ${body},
        code_filename: ${codeFile || undefined},
        code_language: ${codeFile ? 'text' : undefined},
        code_body: ${codeBody || undefined}
      })[0];
      RELATE $auth.id->subscribes->$t.id;
      RELATE $auth.id->voted->$t.id;
      RETURN record::id($t.id);
    `)
    .collect()

  const created = results[results.length - 1]
  const id = typeof created === 'string' ? created : ''

  return new Response(null, {
    status: 303,
    headers: {
      Location: id ? `/forum/${encodeURIComponent(id)}` : '/forum'
    }
  })
}
