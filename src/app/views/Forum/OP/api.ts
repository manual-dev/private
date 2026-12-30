import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import {
  aggregateReactions,
  formatRelativeTime
} from '../../../lib/format.ts'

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
  id: RecordId
  num?: string
  kind?: OpThreadData['kind']
  title: string
  body?: string
  views?: number
  read_min?: number
  reply_count?: number
  created_at?: string
  updated_at?: string
  pinned?: boolean
  votes?: number
  channel_label?: string
  author_obj?: {
    id: RecordId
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
  const user = await getCurrentUser()
  const tRec = new RecordId('forum_thread', idStr(threadId))
  const uRec = user ? new RecordId('user', user.id) : null
  const db = await getSession()

  const [threadRows, reactRows, solRows, voteRows, readRows] = await db
    .query<
      [
        OpRowDb[],
        Array<{ in: RecordId; emoji: string }>,
        Array<{ body?: string; paragraphs?: string[]; author_name?: string }>,
        Array<{ id: RecordId }>,
        Array<{ id: RecordId }>
      ]
    >(surql`
      SELECT id, num, kind, title, body, views, read_min, reply_count,
             created_at, updated_at, pinned, votes,
             board.name AS channel_label,
             author.{id, name, handle, avatar, online, illustrated} AS author_obj,
             paragraphs, figure_src, figure_alt, figure_caption,
             code_filename, code_language, code_body
      FROM ${tRec}
      LIMIT 1;

      SELECT in, emoji FROM reacted WHERE out = ${tRec};

      SELECT body, paragraphs, author.name AS author_name
      FROM forum_reply
      WHERE thread = ${tRec} AND is_solution = true
      LIMIT 1;

      SELECT id FROM voted
      WHERE in = ${uRec ?? new RecordId('user', '__guest__')} AND out = ${tRec}
      LIMIT 1;

      SELECT id FROM read_state
      WHERE in = ${uRec ?? new RecordId('user', '__guest__')} AND out = ${tRec}
      LIMIT 1;
    `)
    .collect()

  const row = threadRows?.[0]
  const a = row?.author_obj
  if (!row || !a) return null

  const solRow = solRows?.[0]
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
    id: idStr(row.id),
    num: row.num ?? `#${idStr(row.id)}`,
    kind: row.kind ?? 'discussion',
    title: row.title,
    views: String(row.views ?? 0),
    readTime: `${row.read_min ?? 1} min`,
    updatedLabel: `Updated ${formatRelativeTime(row.updated_at ?? row.created_at)}`,
    createdLabel: formatRelativeTime(row.created_at),
    pinned: Boolean(row.pinned),
    unread: Boolean(user && !readRows?.[0]),
    votes: Number(row.votes ?? 0),
    upvoted: Boolean(user && voteRows?.[0]),
    channelLabel: row.channel_label ?? 'General',
    totalReplies: Number(row.reply_count ?? 0),
    author: {
      id: idStr(a.id),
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
    reactions: aggregateReactions(reactRows, user?.id, idStr),
    solutionExcerpt,
    solutionAuthorName: solRow?.author_name
  }
}
