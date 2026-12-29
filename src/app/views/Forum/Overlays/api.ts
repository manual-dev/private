import { sql } from '#database'

import { FORUM_CURRENT_USER_ID, listForumChannels } from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type { ForumChannelMeta } from '../types.ts'

const LINE_SPLIT_RE = /\r?\n/

export interface ForumPaletteThreadItem {
  id: string
  num: string
  title: string
  channelLabel: string
}

export async function getForumOverlaysData(): Promise<{
  channels: ForumChannelMeta[]
  threads: ForumPaletteThreadItem[]
}> {
  const [channels, [rows, err]] = await Promise.all([
    listForumChannels(),
    sql<{ id: string; num: string; title: string; channel_label: string }>`
      SELECT t.id, t.num, t.title, c.label AS channel_label
      FROM forum_threads t
      JOIN forum_channels c ON c.id = t.channel_id
      ORDER BY t.pinned DESC, t.created_at DESC
    `
  ])

  if (err) {
    throw err
  }

  return {
    channels: channels.filter((c) => c.id !== 'all'),
    threads: rows.map((r) => ({
      id: r.id,
      num: r.num,
      title: r.title,
      channelLabel: r.channel_label
    }))
  }
}

export async function createThread({ data }: ActionContext): Promise<Response> {
  const channel = typeof data.channel === 'string' ? data.channel.trim() : 'design'
  const kind =
    data.kind === 'question' || data.kind === 'rfc' || data.kind === 'release'
      ? data.kind
      : 'discussion'
  const title = typeof data.title === 'string' ? data.title.trim() : ''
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
      ${id}, ${num}, ${channel}, ${kind}, ${title}, ${preview}, ${FORUM_CURRENT_USER_ID},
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

export async function addForumReaction({ data }: ActionContext): Promise<void> {
  const targetType = data.targetType === 'reply' ? 'reply' : 'thread'
  const targetId = typeof data.targetId === 'string' ? data.targetId.trim() : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji.trim() : ''

  if (!targetId || !emoji || emoji.length > 16) {
    return
  }

  const [existing, err] = await sql<{ count: number; active: number }>`
    SELECT count, active FROM forum_reactions
    WHERE target_type = ${targetType} AND target_id = ${targetId} AND emoji = ${emoji}
    LIMIT 1
  `
  if (err) {
    throw err
  }

  if (existing[0]) {
    await sql`
      UPDATE forum_reactions
      SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
          active = CASE WHEN active = 1 THEN 0 ELSE 1 END
      WHERE target_type = ${targetType} AND target_id = ${targetId} AND emoji = ${emoji}
    `
    return
  }

  await sql`
    INSERT INTO forum_reactions (target_type, target_id, emoji, count, active)
    VALUES (${targetType}, ${targetId}, ${emoji}, 1, 1)
  `
}

