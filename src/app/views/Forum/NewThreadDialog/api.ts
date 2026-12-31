import { RecordId, count, getOrm, idStr, or, toRecordId } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface ChannelOption {
  id: string
  label: string
}

export async function listWritableForumChannels(): Promise<
  ChannelOption[]
> {
  const db = await getOrm()
  const rows = await db
    .select('forum_board')
    .where((b) => b.slug.ne('all'))
    .orderBy((b) => b.sort_order, 'ASC')
    .return((b) => ({ id: b.id, slug: b.slug, name: b.name }))
  return rows.map((b) => ({
    id: b.slug || idStr(b.id),
    label: b.name
  }))
}

export async function createThread({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) return new Response(null, { status: 303, headers: { Location: '/login' } })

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

  const db = await getOrm()
  const channelRec = toRecordId('forum_board', channel)
  const [boardRows, countRows] = await db.batch(
    db
      .select('forum_board')
      .where((b) =>
        channelRec ? or(b.slug.eq(channel), b.id.eq(channelRec)) : b.slug.eq(channel)
      )
      .limit(1)
      .return((b) => ({ id: b.id })),
    db.select('forum_thread').groupAll().return((t) => ({ c: count(t.id) }))
  )

  const board = boardRows[0]
  if (!board) return new Response(null, { status: 400 })

  const total = Number(countRows[0]?.c ?? 0)
  const num = `#${1497 + total}`
  const meRec = new RecordId('user', idStr(user.id))
  const now = new Date()

  const [created] = await db.create('forum_thread').set({
    num,
    board: board.id,
    author: meRec,
    kind,
    title,
    body,
    preview: body.slice(0, 180),
    pinned: false,
    locked: false,
    solved: false,
    views: 0,
    votes: 0,
    reply_count: 0,
    read_min: Math.max(1, Math.round(body.split(/\s+/).length / 200)),
    code_filename: codeFile || undefined,
    code_language: codeFile ? 'text' : undefined,
    code_body: codeBody || undefined,
    created_at: now,
    updated_at: now
  })

  if (created) {
    await db.batch(
      db.relate('subscribes', meRec, created.id),
      db.relate('voted', meRec, created.id)
    )
  }

  const id = created ? idStr(created.id) : ''
  return new Response(null, {
    status: 303,
    headers: {
      Location: id ? `/forum/${encodeURIComponent(id)}` : '/forum'
    }
  })
}
