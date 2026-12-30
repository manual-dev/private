import { rawId, recordId, surqlBatch } from '#database'

import type {
  ReplyMemberView,
  ReplyNodeData,
  ReplyRefLookup
} from './ReplyNode/index.tsx'

export type ReplySort = 'oldest' | 'newest' | 'top'

interface AuthorObj {
  id: string
  name: string
  handle: string
  role?: string | null
  avatar?: string
  online?: boolean
  illustrated?: boolean
}

interface ReplyRow {
  id: string
  parent?: string | null
  author?: string
  author_obj?: AuthorObj
  time_label?: string
  created_at?: number
  votes?: number
  upvoted?: boolean
  is_solution?: boolean
  body?: string
  paragraphs?: string[]
  code_filename?: string | null
  code_language?: string | null
  code_body?: string | null
}

const LINE_SPLIT_RE = /\r?\n/

function toMemberView(m?: AuthorObj): ReplyMemberView | null {
  if (!m?.id) {
    return null
  }
  return {
    id: rawId(m.id),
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
  const tRec = recordId('forum_thread', threadId)

  const [batch, err] = await surqlBatch<
    [
      { author?: string; author_obj?: AuthorObj }[],
      ReplyRow[],
      { out?: string; emoji: string; count?: number; active?: boolean }[],
      { id: string; num?: string }[],
      { id: string; handle?: string }[]
    ]
  >`
    SELECT author, author.{id, name, handle, role, avatar, online, illustrated} AS author_obj
    FROM ${tRec}
    LIMIT 1;

    SELECT id, parent, author,
           author.{id, name, handle, role, avatar, online, illustrated} AS author_obj,
           time_label, created_at, votes, upvoted, is_solution,
           body, paragraphs, code_filename, code_language, code_body
    FROM forum_reply
    WHERE thread = ${tRec}
    ORDER BY created_at ASC;

    SELECT out, emoji, count, active
    FROM reacted
    WHERE out.thread = ${tRec};

    SELECT id, num FROM forum_thread WHERE num != NONE;

    SELECT id, handle FROM user WHERE handle != NONE;
  `

  if (err) {
    throw err
  }

  const [threadRows, replyRows, reactRows, threadNumRows, handleRows] = batch
  const threadRow = threadRows[0]
  const members: Record<string, ReplyMemberView> = {}

  const threadAuthorView = toMemberView(threadRow?.author_obj)
  if (threadAuthorView) {
    members[threadAuthorView.id] = threadAuthorView
  }

  const reactionsByReply = new Map<
    string,
    { emoji: string; count: number; active: boolean }[]
  >()
  for (const r of reactRows) {
    const targetId = rawId(r.out)
    const list = reactionsByReply.get(targetId) ?? []
    list.push({
      emoji: r.emoji,
      count: r.count ?? 1,
      active: Boolean(r.active)
    })
    reactionsByReply.set(targetId, list)
  }

  const byId = new Map<string, ReplyNodeData>()
  const roots: ReplyNodeData[] = []

  for (const row of replyRows) {
    const id = rawId(row.id)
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
      authorId: row.author ? rawId(row.author) : '',
      time: row.time_label ?? 'Recently',
      createdAt: row.created_at ?? 0,
      votes: row.votes ?? 0,
      upvoted: Boolean(row.upvoted),
      isSolution: Boolean(row.is_solution),
      paragraphs,
      code:
        row.code_filename && row.code_body
          ? {
              filename: row.code_filename,
              language: row.code_language ?? 'text',
              code: row.code_body
            }
          : undefined,
      reactions: reactionsByReply.get(id) ?? [],
      children: []
    })
  }

  for (const row of replyRows) {
    const id = rawId(row.id)
    const node = byId.get(id)
    if (!node) {
      continue
    }
    if (row.parent) {
      const parent = byId.get(rawId(row.parent))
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
    opAuthorId: threadRow?.author ? rawId(threadRow.author) : '',
    totalReplies: replyRows.length,
    replies: roots,
    members,
    refs: {
      threadIdByNum: new Map(
        threadNumRows
          .filter((t) => typeof t.num === 'string' && t.num)
          .map((t) => [t.num!, rawId(t.id)])
      ),
      memberIdByHandle: new Map(
        handleRows
          .filter((h) => typeof h.handle === 'string' && h.handle)
          .map((h) => [h.handle!.toLowerCase(), rawId(h.id)])
      )
    }
  }
}
