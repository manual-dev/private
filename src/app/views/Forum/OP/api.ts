import { rawId, surql, surqlOne } from '#database'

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

export async function getForumOpData(
  threadId: string
): Promise<OpThreadData | null> {
  const [
    [row, threadErr],
    [reactRows, reactErr],
    [replyCountRow, replyCountErr],
    [solRow, solErr]
  ] = await Promise.all([
    surqlOne<{
      id: string
      num?: string
      kind?: OpThreadData['kind']
      title: string
      body?: string
      views?: string | number
      read_time?: string
      updated_label?: string
      created_label?: string
      pinned?: boolean
      unread?: boolean
      votes?: number
      upvoted?: boolean
      author?: string
      channel_label?: string
      paragraphs?: string[]
      figure_src?: string | null
      figure_alt?: string | null
      figure_caption?: string | null
      code_filename?: string | null
      code_language?: string | null
      code_body?: string | null
    }>`
      SELECT id, num, kind, title, body, views, read_time, updated_label,
             created_label, pinned, unread, votes, upvoted, author,
             board.name AS channel_label, paragraphs,
             figure_src, figure_alt, figure_caption,
             code_filename, code_language, code_body
      FROM type::record('forum_thread', ${rawId(threadId)})
      LIMIT 1
    `,
    surql<{ emoji: string; count?: number; active?: boolean }>`
      SELECT emoji, count, active
      FROM reacted
      WHERE out = type::record('forum_thread', ${rawId(threadId)})
    `,
    surqlOne<{ count: number }>`
      SELECT count() FROM forum_reply
      WHERE thread = type::record('forum_thread', ${rawId(threadId)})
      GROUP ALL
    `,
    surqlOne<{
      body?: string
      paragraphs?: string[]
      author_name?: string
    }>`
      SELECT body, paragraphs, author.name AS author_name
      FROM forum_reply
      WHERE thread = type::record('forum_thread', ${rawId(threadId)}) AND is_solution = true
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

  if (!row) {
    return null
  }

  const authorId = row.author ? rawId(row.author) : ''
  const [a, authorErr] = await surqlOne<{
    id: string
    name: string
    handle: string
    avatar?: string
    online?: boolean
    illustrated?: boolean
  }>`
    SELECT id, name, handle, avatar, online, illustrated
    FROM type::record('user', ${authorId})
    LIMIT 1
  `
  if (authorErr) {
    throw authorErr
  }
  if (!a) {
    return null
  }

  const paragraphs =
    Array.isArray(row.paragraphs) && row.paragraphs.length > 0
      ? row.paragraphs
      : row.body
        ? row.body.split(/\r?\n/).filter(Boolean)
        : []

  const solutionExcerpt = solRow
    ? (Array.isArray(solRow.paragraphs) ? solRow.paragraphs[0] : undefined) ??
      solRow.body
    : undefined

  return {
    id: rawId(row.id),
    num: row.num ?? `#${rawId(row.id)}`,
    kind: row.kind ?? 'discussion',
    title: row.title,
    views: String(row.views ?? 0),
    readTime: row.read_time ?? '1 min',
    updatedLabel: row.updated_label ?? 'Updated recently',
    createdLabel: row.created_label ?? 'Recently',
    pinned: Boolean(row.pinned),
    unread: Boolean(row.unread),
    votes: row.votes ?? 0,
    upvoted: Boolean(row.upvoted),
    channelLabel: row.channel_label ?? 'General',
    totalReplies: replyCountRow?.count ?? 0,
    author: {
      id: rawId(a.id),
      name: a.name,
      handle: a.handle,
      avatar: a.avatar ?? '',
      online: Boolean(a.online),
      illustrated: Boolean(a.illustrated)
    },
    paragraphs,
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
      count: r.count ?? 1,
      active: Boolean(r.active)
    })),
    solutionExcerpt,
    solutionAuthorName: solRow?.author_name
  }
}
