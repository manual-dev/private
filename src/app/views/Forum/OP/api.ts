import { sql } from '#database'

export interface OpAuthor {
  id: string
  name: string
  handle: string
  avatar: string
  online: boolean
  illustrated: boolean
}

export interface OpThreadData {
  id: string
  num: string
  kind: 'discussion' | 'question' | 'rfc' | 'release'
  title: string
  views: string
  readTime: string
  updatedLabel: string
  createdLabel: string
  pinned: boolean
  unread: boolean
  votes: number
  upvoted: boolean
  channelLabel: string
  totalReplies: number
  author: OpAuthor
  paragraphs: string[]
  figure?: { src: string; alt: string; caption: string }
  code?: { filename: string; language: string; code: string }
  reactions: { emoji: string; count: number; active: boolean }[]
  solutionExcerpt?: string
  solutionAuthorName?: string
}

function parseParagraphs(json: string): string[] {
  try {
    const parsed: unknown = JSON.parse(json)
    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string => typeof item === 'string'
        )
      : []
  } catch {
    return []
  }
}

export async function getForumOpData(
  threadId: string
): Promise<OpThreadData | null> {
  const [
    [threadRows, threadErr],
    [reactRows, reactErr],
    [replyCountRows, replyCountErr],
    [solRows, solErr]
  ] = await Promise.all([
    sql<{
      id: string
      num: string
      kind: OpThreadData['kind']
      title: string
      views: string
      read_time: string
      updated_label: string
      created_label: string
      pinned: number
      unread: number
      votes: number
      upvoted: number
      author_id: string
      channel_label: string
      op_paragraphs_json: string
      figure_src: string | null
      figure_alt: string | null
      figure_caption: string | null
      code_filename: string | null
      code_language: string | null
      code_body: string | null
    }>`
      SELECT t.id, t.num, t.kind, t.title, t.views, t.read_time, t.updated_label,
             t.created_label, t.pinned, t.unread, t.votes, t.upvoted, t.author_id,
             c.label AS channel_label, t.op_paragraphs_json,
             t.figure_src, t.figure_alt, t.figure_caption,
             t.code_filename, t.code_language, t.code_body
      FROM forum_threads t
      JOIN forum_channels c ON c.id = t.channel_id
      WHERE t.id = ${threadId}
      LIMIT 1
    `,
    sql<{ emoji: string; count: number; active: number }>`
      SELECT emoji, count, active
      FROM forum_reactions
      WHERE target_type = 'thread' AND target_id = ${threadId}
    `,
    sql<{ total: number }>`
      SELECT COUNT(*) AS total FROM forum_replies WHERE thread_id = ${threadId}
    `,
    sql<{ paragraphs_json: string; author_name: string }>`
      SELECT r.paragraphs_json, m.name AS author_name
      FROM forum_replies r
      JOIN users m ON m.id = r.author_id
      WHERE r.thread_id = ${threadId} AND r.is_solution = 1
      LIMIT 1
    `
  ])

  if (threadErr) {
    throw threadErr
  }
  if (reactErr) {
    throw reactErr
  }
  if (replyCountErr) {
    throw replyCountErr
  }
  if (solErr) {
    throw solErr
  }

  const row = threadRows[0]
  if (!row) {
    return null
  }

  const [authorRows, authorErr] = await sql<{
    id: string
    name: string
    handle: string
    avatar: string
    online: number
    illustrated: number
  }>`
    SELECT id, name, handle, avatar, online, illustrated
    FROM users
    WHERE id = ${row.author_id}
    LIMIT 1
  `
  if (authorErr) {
    throw authorErr
  }
  const a = authorRows[0]
  if (!a) {
    return null
  }

  let solutionExcerpt: string | undefined
  if (solRows[0]) {
    const parsed = parseParagraphs(solRows[0].paragraphs_json)
    solutionExcerpt = parsed[0]
  }

  return {
    id: row.id,
    num: row.num,
    kind: row.kind,
    title: row.title,
    views: row.views,
    readTime: row.read_time,
    updatedLabel: row.updated_label,
    createdLabel: row.created_label,
    pinned: row.pinned === 1,
    unread: row.unread === 1,
    votes: row.votes,
    upvoted: row.upvoted === 1,
    channelLabel: row.channel_label,
    totalReplies: replyCountRows[0]?.total ?? 0,
    author: {
      id: a.id,
      name: a.name,
      handle: a.handle,
      avatar: a.avatar,
      online: a.online === 1,
      illustrated: a.illustrated === 1
    },
    paragraphs: parseParagraphs(row.op_paragraphs_json),
    figure:
      row.figure_src && row.figure_alt && row.figure_caption
        ? {
            src: row.figure_src,
            alt: row.figure_alt,
            caption: row.figure_caption
          }
        : undefined,
    code:
      row.code_filename && row.code_body
        ? {
            filename: row.code_filename,
            language: row.code_language ?? 'text',
            code: row.code_body
          }
        : undefined,
    reactions: reactRows.map((r) => ({
      emoji: r.emoji,
      count: r.count,
      active: r.active === 1
    })),
    solutionExcerpt,
    solutionAuthorName: solRows[0]?.author_name
  }
}
