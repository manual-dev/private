import { RecordId, getSession, idStr, surql } from '#database'
import { formatRelativeTime, toSec } from '../../../lib/format.ts'

import type {
  ReplyMemberView,
  ReplyNodeData,
  ReplyRefLookup
} from './ReplyNode/index.tsx'

export type ReplySort = 'oldest' | 'newest' | 'top'

interface ReplyProjectedRow {
  id: string
  parentId?: string | null
  authorId: string
  author?: ReplyMemberView
  created_at?: string | Date
  votes: number
  isSolution: boolean
  body?: string
  upvoted: boolean
  reactions: { emoji: string; count: number; active: boolean }[]
}

const LINE_SPLIT_RE = /\r?\n/

export async function getForumReplyListData(
  threadId: string,
  replySort: ReplySort = 'oldest'
): Promise<{
  opAuthorId: string
  totalReplies: number
  replies: ReplyNodeData[]
  members: Record<string, ReplyMemberView>
  refs: ReplyRefLookup
}> {
  const tRec = new RecordId('forum_thread', idStr(threadId))
  const db = await getSession()

  const [threadRows, replyRows, threadNumRows, handleRows] = await db
    .query<
      [
        Array<{ authorId: string; author?: ReplyMemberView }>,
        ReplyProjectedRow[],
        Array<{ id: string; num: string }>,
        Array<{ id: string; handle: string }>
      ]
    >(surql`
      SELECT
        record::id(author) AS authorId,
        author.{ id: record::id(id), name, handle, role, avatar, online, illustrated } AS author
      FROM ${tRec}
      LIMIT 1;

      SELECT
        record::id(id) AS id,
        IF parent != NONE { record::id(parent) } ELSE { NONE } AS parentId,
        record::id(author) AS authorId,
        author.{ id: record::id(id), name, handle, role, avatar, online, illustrated } AS author,
        created_at,
        votes,
        is_solution AS isSolution,
        body,
        (count(SELECT id FROM voted WHERE in = $auth.id AND out = $parent.id) > 0) AS upvoted,
        (
          SELECT emoji, count() AS count, ($auth.id != NONE AND $auth.id IN array::group(in)) AS active
          FROM reacted
          WHERE out = $parent.id
          GROUP BY emoji
        ) AS reactions
      FROM forum_reply
      WHERE thread = ${tRec}
      ORDER BY created_at ASC;

      SELECT record::id(id) AS id, num FROM forum_thread WHERE num != '';

      SELECT record::id(id) AS id, handle FROM user WHERE handle != '';
    `)
    .collect()

  const threadRow = threadRows?.[0]
  const members: Record<string, ReplyMemberView> = {}
  if (threadRow?.author) {
    members[threadRow.author.id] = threadRow.author
  }

  const byId = new Map<string, ReplyNodeData>()
  const roots: ReplyNodeData[] = []

  for (const row of replyRows ?? []) {
    if (row.author && !members[row.author.id]) {
      members[row.author.id] = row.author
    }
    const paragraphs = row.body
      ? row.body
          .split(LINE_SPLIT_RE)
          .map((line) => line.trim())
          .filter(Boolean)
      : []
    byId.set(row.id, {
      id: row.id,
      authorId: row.authorId,
      time: formatRelativeTime(row.created_at),
      createdAt: toSec(row.created_at),
      votes: Number(row.votes ?? 0),
      upvoted: Boolean(row.upvoted),
      isSolution: Boolean(row.isSolution),
      paragraphs,
      reactions: row.reactions ?? [],
      children: []
    })
  }

  for (const row of replyRows ?? []) {
    const node = byId.get(row.id)
    if (!node) continue
    if (row.parentId) {
      const parent = byId.get(row.parentId)
      if (parent) {
        parent.children.push(node)
        continue
      }
    }
    roots.push(node)
  }

  if (replySort === 'newest') {
    roots.sort((a, b) => b.createdAt - a.createdAt)
  } else if (replySort === 'top') {
    roots.sort(
      (a, b) => b.votes - a.votes || a.createdAt - b.createdAt
    )
  }

  return {
    opAuthorId: threadRow?.authorId ?? '',
    totalReplies: (replyRows ?? []).length,
    replies: roots,
    members,
    refs: {
      threadIdByNum: new Map(
        (threadNumRows ?? []).map((t) => [t.num, t.id])
      ),
      memberIdByHandle: new Map(
        (handleRows ?? []).map((h) => [h.handle.toLowerCase(), h.id])
      )
    }
  }
}
