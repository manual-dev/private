import { RecordId, getSession, idStr, surql } from '#database'
import { formatRelativeTime } from '../../../lib/format.ts'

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

interface OpProjectedRow {
  id: string
  num?: string
  kind: OpThreadData['kind']
  title: string
  body?: string
  views: number
  read_min: number
  reply_count: number
  created_at?: string | Date
  updated_at?: string | Date
  pinned: boolean
  votes: number
  channelLabel?: string
  author: OpAuthor
  figure?: { src: string; alt: string; caption: string } | null
  code?: { filename: string; language: string; code: string } | null
  upvoted: boolean
  unread: boolean
  reactions: { emoji: string; count: number; active: boolean }[]
}

const LINE_SPLIT_RE = /\r?\n/

export async function getForumOpData(
  threadId: string
): Promise<OpThreadData | null> {
  const tRec = new RecordId('forum_thread', idStr(threadId))
  const db = await getSession()

  const [threadRows, solRows] = await db
    .query<
      [OpProjectedRow[], Array<{ body?: string; authorName?: string }>]
    >(surql`
      SELECT
        record::id(id) AS id,
        num,
        kind,
        title,
        body,
        views,
        read_min,
        reply_count,
        created_at,
        updated_at,
        pinned,
        votes,
        board.name AS channelLabel,
        author.{ id: record::id(id), name, handle, avatar, online, illustrated } AS author,
        IF figure_src != NONE AND figure_alt != NONE AND figure_caption != NONE
          THEN { src: figure_src, alt: figure_alt, caption: figure_caption }
          ELSE NONE
        END AS figure,
        IF code_filename != NONE AND code_body != NONE
          THEN { filename: code_filename, language: code_language ?? 'text', code: code_body }
          ELSE NONE
        END AS code,
        (count(SELECT id FROM voted WHERE in = $auth.id AND out = $parent.id) > 0) AS upvoted,
        ($auth != NONE AND count(SELECT id FROM read_state WHERE in = $auth.id AND out = $parent.id) = 0) AS unread,
        (
          SELECT emoji, count() AS count, ($auth.id != NONE AND $auth.id IN array::group(in)) AS active
          FROM reacted
          WHERE out = $parent.id
          GROUP BY emoji
        ) AS reactions
      FROM ${tRec}
      LIMIT 1;

      SELECT body, author.name AS authorName
      FROM forum_reply
      WHERE thread = ${tRec} AND is_solution = true
      LIMIT 1;
    `)
    .collect()

  const row = threadRows?.[0]
  if (!row?.author) return null

  const solRow = solRows?.[0]
  const paragraphs = row.body
    ? row.body
        .split(LINE_SPLIT_RE)
        .map((line) => line.trim())
        .filter(Boolean)
    : []

  const solutionExcerpt = solRow?.body
    ? solRow.body
        .split(LINE_SPLIT_RE)
        .map((line) => line.trim())
        .find(Boolean) ?? solRow.body
    : undefined

  return {
    id: row.id,
    num: row.num || `#${row.id}`,
    kind: row.kind ?? 'discussion',
    title: row.title,
    views: String(row.views ?? 0),
    readTime: `${row.read_min ?? 1} min`,
    updatedLabel: `Updated ${formatRelativeTime(row.updated_at ?? row.created_at)}`,
    createdLabel: formatRelativeTime(row.created_at),
    pinned: Boolean(row.pinned),
    unread: Boolean(row.unread),
    votes: Number(row.votes ?? 0),
    upvoted: Boolean(row.upvoted),
    channelLabel: row.channelLabel ?? 'General',
    totalReplies: Number(row.reply_count ?? 0),
    author: row.author,
    paragraphs,
    figure: row.figure ?? undefined,
    code: row.code ?? undefined,
    reactions: row.reactions ?? [],
    solutionExcerpt,
    solutionAuthorName: solRow?.authorName
  }
}
