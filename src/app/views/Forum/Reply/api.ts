import { rawId, surql, surqlOne } from '#database'

import type {
  ReplyMemberView,
  ReplyNodeData,
  ReplyRefLookup
} from './ReplyNode/index.tsx'

export type ReplySort = 'oldest' | 'newest' | 'top'

interface ReplyRow {
  id: string
  parent?: string | null
  author?: string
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
  const [
    [threadRow, threadErr],
    [replyRows, replyErr],
    [reactRows, reactErr],
    [memberRows, memberErr],
    [threadNumRows, threadNumErr]
  ] = await Promise.all([
    surqlOne<{ author?: string }>`
      SELECT author FROM type::record('forum_thread', ${rawId(threadId)}) LIMIT 1
    `,
    surql<ReplyRow>`
      SELECT id, parent, author, time_label, created_at, votes, upvoted,
             is_solution, body, paragraphs, code_filename, code_language, code_body
      FROM forum_reply
      WHERE thread = type::record('forum_thread', ${rawId(threadId)})
      ORDER BY created_at ASC
    `,
    surql<{
      out?: string
      emoji: string
      count?: number
      active?: boolean
    }>`
      SELECT out, emoji, count, active
      FROM reacted
      WHERE out.thread = type::record('forum_thread', ${rawId(threadId)})
    `,
    surql<{
      id: string
      name: string
      handle: string
      role?: string | null
      avatar?: string
      online?: boolean
      illustrated?: boolean
    }>`
      SELECT id, name, handle, role, avatar, online, illustrated
      FROM user
    `,
    surql<{
      id: string
      num?: string
    }>`SELECT id, num FROM forum_thread`
  ])

  if (threadErr) {
    throw threadErr
  }
  if (replyErr) {
    throw replyErr
  }
  if (reactErr) {
    throw reactErr
  }
  if (memberErr) {
    throw memberErr
  }
  if (threadNumErr) {
    throw threadNumErr
  }

  const members: Record<string, ReplyMemberView> = {}
  const memberIdByHandle = new Map<string, string>()
  for (const m of memberRows) {
    const id = rawId(m.id)
    members[id] = {
      id,
      name: m.name,
      handle: m.handle,
      role: m.role ?? undefined,
      avatar: m.avatar ?? '',
      online: Boolean(m.online),
      illustrated: Boolean(m.illustrated)
    }
    memberIdByHandle.set(m.handle.toLowerCase(), id)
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
    const paragraphs =
      Array.isArray(row.paragraphs) && row.paragraphs.length > 0
        ? row.paragraphs
        : row.body
          ? row.body.split(/\r?\n/).filter(Boolean)
          : []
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
      memberIdByHandle
    }
  }
}
