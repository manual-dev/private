import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import {
  aggregateReactions,
  formatRelativeTime,
  toSec
} from '../../../lib/format.ts'

import type {
  ReplyMemberView,
  ReplyNodeData,
  ReplyRefLookup
} from './ReplyNode/index.tsx'

export type ReplySort = 'oldest' | 'newest' | 'top'

interface AuthorObj {
  id: RecordId
  name: string
  handle: string
  role?: string | null
  avatar?: string
  online?: boolean
  illustrated?: boolean
}

interface ReplyRow {
  id: RecordId
  parent?: RecordId | null
  author?: RecordId
  author_obj?: AuthorObj
  created_at?: string
  votes?: number
  is_solution?: boolean
  body?: string
  paragraphs?: string[]
}

const LINE_SPLIT_RE = /\r?\n/

function toMemberView(m?: AuthorObj): ReplyMemberView | null {
  if (!m?.id) return null
  return {
    id: idStr(m.id),
    name: m.name,
    handle: m.handle,
    role: m.role ?? undefined,
    avatar: m.avatar ?? '',
    online: Boolean(m.online),
    illustrated: Boolean(m.illustrated)
  }
}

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
  const user = await getCurrentUser()
  const tRec = new RecordId('forum_thread', idStr(threadId))
  const uRec = user ? new RecordId('user', user.id) : null
  const db = await getSession()

  const [
    threadRows,
    replyRows,
    reactRows,
    votedRows,
    threadNumRows,
    handleRows
  ] = await db
    .query<
      [
        Array<{ author?: RecordId; author_obj?: AuthorObj }>,
        ReplyRow[],
        Array<{ in: RecordId; out: RecordId; emoji: string }>,
        Array<{ out: RecordId }>,
        Array<{ id: RecordId; num?: string }>,
        Array<{ id: RecordId; handle?: string }>
      ]
    >(surql`
      SELECT author, author.{id, name, handle, role, avatar, online, illustrated} AS author_obj
      FROM ${tRec}
      LIMIT 1;

      SELECT id, parent, author,
             author.{id, name, handle, role, avatar, online, illustrated} AS author_obj,
             created_at, votes, is_solution, body, paragraphs
      FROM forum_reply
      WHERE thread = ${tRec}
      ORDER BY created_at ASC;

      SELECT in, out, emoji FROM reacted WHERE out.thread = ${tRec};

      SELECT out FROM voted
      WHERE in = ${uRec ?? new RecordId('user', '__guest__')}
        AND record::tb(out) = 'forum_reply';

      SELECT id, num FROM forum_thread WHERE num != '';

      SELECT id, handle FROM user WHERE handle != '';
    `)
    .collect()

  const threadRow = threadRows?.[0]
  const members: Record<string, ReplyMemberView> = {}
  const threadAuthorView = toMemberView(threadRow?.author_obj)
  if (threadAuthorView) {
    members[threadAuthorView.id] = threadAuthorView
  }

  const votedSet = new Set((votedRows ?? []).map((v) => idStr(v.out)))
  const rawReactByReply = new Map<string, Array<{ in: RecordId; emoji: string }>>()
  for (const r of reactRows ?? []) {
    const key = idStr(r.out)
    const list = rawReactByReply.get(key) ?? []
    list.push({ in: r.in, emoji: r.emoji })
    rawReactByReply.set(key, list)
  }

  const byId = new Map<string, ReplyNodeData>()
  const roots: ReplyNodeData[] = []

  for (const row of replyRows ?? []) {
    const id = idStr(row.id)
    const authorView = toMemberView(row.author_obj)
    if (authorView && !members[authorView.id]) {
      members[authorView.id] = authorView
    }
    let paragraphs: string[] = []
    if (Array.isArray(row.paragraphs) && row.paragraphs.length > 0) {
      paragraphs = row.paragraphs
    } else if (row.body) {
      paragraphs = row.body.split(LINE_SPLIT_RE).filter(Boolean)
    }
    byId.set(id, {
      id,
      authorId: row.author ? idStr(row.author) : '',
      time: formatRelativeTime(row.created_at),
      createdAt: toSec(row.created_at),
      votes: Number(row.votes ?? 0),
      upvoted: Boolean(user && votedSet.has(id)),
      isSolution: Boolean(row.is_solution),
      paragraphs,
      reactions: aggregateReactions(
        rawReactByReply.get(id),
        user?.id,
        idStr
      ),
      children: []
    })
  }

  for (const row of replyRows ?? []) {
    const id = idStr(row.id)
    const node = byId.get(id)
    if (!node) continue
    if (row.parent) {
      const parent = byId.get(idStr(row.parent))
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
    opAuthorId: threadRow?.author ? idStr(threadRow.author) : '',
    totalReplies: (replyRows ?? []).length,
    replies: roots,
    members,
    refs: {
      threadIdByNum: new Map(
        (threadNumRows ?? [])
          .filter((t) => typeof t.num === 'string' && t.num)
          .map((t) => [t.num!, idStr(t.id)])
      ),
      memberIdByHandle: new Map(
        (handleRows ?? [])
          .filter((h) => typeof h.handle === 'string' && h.handle)
          .map((h) => [h.handle!.toLowerCase(), idStr(h.id)])
      )
    }
  }
}
