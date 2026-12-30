import { rawId, recordId, surqlBatch } from '#database'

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

interface OpRowDb {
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
  channel_label?: string
  author_obj?: {
    id: string
    name: string
    handle: string
    avatar?: string
    online?: boolean
    illustrated?: boolean
  }
  paragraphs?: string[]
  figure_src?: string | null
  figure_alt?: string | null
  figure_caption?: string | null
  code_filename?: string | null
  code_language?: string | null
  code_body?: string | null
}

const LINE_SPLIT_RE = /\r?\n/

export async function getForumOpData(
  threadId: string
): Promise<OpThreadData | null> {
  const tRec = recordId('forum_thread', threadId)

  const [batch, err] = await surqlBatch<
    [
      OpRowDb[],
      { emoji: string; count?: number; active?: boolean }[],
      { count: number }[],
      { body?: string; paragraphs?: string[]; author_name?: string }[]
    ]
  >`
    SELECT id, num, kind, title, body, views, read_time, updated_label,
           created_label, pinned, unread, votes, upvoted,
           board.name AS channel_label,
           author.{id, name, handle, avatar, online, illustrated} AS author_obj,
           paragraphs, figure_src, figure_alt, figure_caption,
           code_filename, code_language, code_body
    FROM ${tRec}
    LIMIT 1;

    SELECT emoji, count, active
    FROM reacted
    WHERE out = ${tRec};

    SELECT count() AS count
    FROM forum_reply
    WHERE thread = ${tRec}
    GROUP ALL;

    SELECT body, paragraphs, author.name AS author_name
    FROM forum_reply
    WHERE thread = ${tRec} AND is_solution = true
    LIMIT 1;
  `

  if (err) {
    throw err
  }

  const [threadRows, reactRows, replyCountRows, solRows] = batch
  const row = threadRows[0]
  const a = row?.author_obj
  if (!row || !a) {
    return null
  }

  const solRow = solRows[0]
  let paragraphs: string[] = []
  if (Array.isArray(row.paragraphs) && row.paragraphs.length > 0) {
    paragraphs = row.paragraphs
  } else if (row.body) {
    paragraphs = row.body.split(LINE_SPLIT_RE).filter(Boolean)
  }

  const solutionExcerpt = solRow
    ? (Array.isArray(solRow.paragraphs)
        ? solRow.paragraphs[0]
        : undefined) ?? solRow.body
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
    totalReplies: Number(replyCountRows[0]?.count ?? 0),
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
