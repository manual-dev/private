import { and, getOrm, idStr, toRecordId } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { aggregateReactions, formatRelativeTime } from '../../../lib/format.ts'

import type { UserSummary } from '#db'

export type OpAuthor = Omit<UserSummary, 'role'>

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

const LINE_SPLIT_RE = /\r?\n/

export async function getForumOpData(
  threadId: string
): Promise<OpThreadData | null> {
  const tRec = toRecordId('forum_thread', threadId)
  if (!tRec) return null

  const [user, db] = await Promise.all([getCurrentUser(), getOrm()])
  const meRec = user ? toRecordId('user', user.id) : null

  const [threadRows, solRows, reactionRows, voteRows, readRows] =
    await db.batch(
      db
        .select('forum_thread')
        .where((t) => t.id.eq(tRec))
        .limit(1)
        .return((t) => ({
          id: t.id,
          num: t.num,
          board: t.board,
          author: t.author,
          kind: t.kind,
          title: t.title,
          body: t.body,
          views: t.views,
          read_min: t.read_min,
          reply_count: t.reply_count,
          created_at: t.created_at,
          updated_at: t.updated_at,
          pinned: t.pinned,
          votes: t.votes,
          figure_src: t.figure_src,
          figure_alt: t.figure_alt,
          figure_caption: t.figure_caption,
          code_filename: t.code_filename,
          code_language: t.code_language,
          code_body: t.code_body
        })),
      db
        .select('forum_reply')
        .where((r) => and(r.thread.eq(tRec), r.is_solution.eq(true)))
        .limit(1)
        .return((r) => ({ body: r.body, author: r.author })),
      db
        .select('reacted')
        .where((r) => r.out.eq(tRec as never))
        .return((r) => ({ in: r.in, emoji: r.emoji })),
      meRec
        ? db
            .select('voted')
            .where((v) => and(v.in.eq(meRec as never), v.out.eq(tRec as never)))
            .limit(1)
            .return((v) => ({ id: v.id }))
        : db.select('voted').limit(0).return((v) => ({ id: v.id })),
      meRec
        ? db
            .select('read_state')
            .where((r) => and(r.in.eq(meRec as never), r.out.eq(tRec as never)))
            .limit(1)
            .return((r) => ({ id: r.id }))
        : db.select('read_state').limit(0).return((r) => ({ id: r.id }))
    )

  const row = threadRows[0]
  if (!row) return null

  const solRow = solRows[0]
  const userIds = [row.author]
  if (solRow?.author) userIds.push(solRow.author)

  const [boardRows, userRows] = await db.batch(
    db
      .select('forum_board')
      .where((b) => b.id.eq(row.board))
      .limit(1)
      .return((b) => ({ name: b.name })),
    db
      .select('user')
      .where((u) => u.id.inside(userIds))
      .return((u) => ({
        id: u.id,
        name: u.name,
        handle: u.handle,
        avatar: u.avatar,
        online: u.online,
        illustrated: u.illustrated
      }))
  )

  const authorRow = userRows.find((u) => idStr(u.id) === idStr(row.author))
  if (!authorRow) return null
  const solAuthorRow = solRow?.author
    ? userRows.find((u) => idStr(u.id) === idStr(solRow.author))
    : undefined

  const id = idStr(row.id)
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
    id,
    num: row.num || `#${id}`,
    kind: row.kind ?? 'discussion',
    title: row.title,
    views: String(row.views ?? 0),
    readTime: `${row.read_min ?? 1} min`,
    updatedLabel: `Updated ${formatRelativeTime(row.updated_at ?? row.created_at)}`,
    createdLabel: formatRelativeTime(row.created_at),
    pinned: Boolean(row.pinned),
    unread: Boolean(meRec) && readRows.length === 0,
    votes: Number(row.votes ?? 0),
    upvoted: voteRows.length > 0,
    channelLabel: boardRows[0]?.name ?? 'General',
    totalReplies: Number(row.reply_count ?? 0),
    author: {
      id: idStr(authorRow.id),
      name: authorRow.name,
      handle: authorRow.handle,
      avatar: authorRow.avatar,
      online: authorRow.online,
      illustrated: authorRow.illustrated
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
    reactions: aggregateReactions(reactionRows, user?.id, idStr),
    solutionExcerpt,
    solutionAuthorName: solAuthorRow?.name
  }
}
