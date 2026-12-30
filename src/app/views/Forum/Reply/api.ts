import { sql } from '#database'

import type {
  ReplyMemberView,
  ReplyNodeData,
  ReplyRefLookup
} from './ReplyNode/index.tsx'

export type ReplySort = 'oldest' | 'newest' | 'top'

interface ReplyRow {
  id: string
  parent_id: string | null
  author_id: string
  time_label: string
  created_at: number
  votes: number
  upvoted: number
  is_solution: number
  paragraphs_json: string
  code_filename: string | null
  code_language: string | null
  code_body: string | null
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
    [threadRows, threadErr],
    [replyRows, replyErr],
    [reactRows, reactErr],
    [memberRows, memberErr],
    [threadNumRows, threadNumErr]
  ] = await Promise.all([
    sql<{ author_id: string }>`
      SELECT author_id FROM forum_threads WHERE id = ${threadId} LIMIT 1
    `,
    sql<ReplyRow>`
      SELECT id, parent_id, author_id, time_label, created_at, votes, upvoted,
             is_solution, paragraphs_json, code_filename, code_language, code_body
      FROM forum_replies
      WHERE thread_id = ${threadId}
      ORDER BY created_at ASC
    `,
    sql<{
      target_id: string
      emoji: string
      count: number
      active: number
    }>`
      SELECT r.target_id, r.emoji, r.count, r.active
      FROM forum_reactions r
      JOIN forum_replies fr ON fr.id = r.target_id
      WHERE r.target_type = 'reply' AND fr.thread_id = ${threadId}
    `,
    sql<{
      id: string
      name: string
      handle: string
      role: string | null
      avatar: string
      online: number
      illustrated: number
    }>`
      SELECT id, name, handle, role, avatar, online, illustrated
      FROM users
    `,
    sql<{
      id: string
      num: string
    }>`SELECT id, num FROM forum_threads`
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
    members[m.id] = {
      id: m.id,
      name: m.name,
      handle: m.handle,
      role: m.role ?? undefined,
      avatar: m.avatar,
      online: m.online === 1,
      illustrated: m.illustrated === 1
    }
    memberIdByHandle.set(m.handle.toLowerCase(), m.id)
  }

  const reactionsByReply = new Map<
    string,
    { emoji: string; count: number; active: boolean }[]
  >()
  for (const r of reactRows) {
    const list = reactionsByReply.get(r.target_id) ?? []
    list.push({
      emoji: r.emoji,
      count: r.count,
      active: r.active === 1
    })
    reactionsByReply.set(r.target_id, list)
  }

  const byId = new Map<string, ReplyNodeData>()
  const roots: ReplyNodeData[] = []

  for (const row of replyRows) {
    byId.set(row.id, {
      id: row.id,
      authorId: row.author_id,
      time: row.time_label,
      createdAt: row.created_at,
      votes: row.votes,
      upvoted: row.upvoted === 1,
      isSolution: row.is_solution === 1,
      paragraphs: parseParagraphs(row.paragraphs_json),
      code:
        row.code_filename && row.code_body
          ? {
              filename: row.code_filename,
              language: row.code_language ?? 'text',
              code: row.code_body
            }
          : undefined,
      reactions: reactionsByReply.get(row.id) ?? [],
      children: []
    })
  }

  for (const row of replyRows) {
    const node = byId.get(row.id)
    if (!node) {
      continue
    }
    if (row.parent_id) {
      const parent = byId.get(row.parent_id)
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
    opAuthorId: threadRows[0]?.author_id ?? '',
    totalReplies: replyRows.length,
    replies: roots,
    members,
    refs: {
      threadIdByNum: new Map(threadNumRows.map((t) => [t.num, t.id])),
      memberIdByHandle
    }
  }
}
