import {
  buildUserMap,
  getOrm,
  getUserEdgeTargetIds,
  idStr,
  toRecordId
} from '#db'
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
  const tRec = toRecordId('forum_thread', threadId)
  if (!tRec) {
    return {
      opAuthorId: '',
      totalReplies: 0,
      replies: [],
      members: {},
      refs: { threadIdByNum: new Map(), memberIdByHandle: new Map() }
    }
  }

  const [user, db] = await Promise.all([getCurrentUser(), getOrm()])

  const [[threadRows, replyRows, threadNumRows, handleRows], votedIds] =
    await Promise.all([
      db.batch(
        db
          .select('forum_thread')
          .where((t) => t.id.eq(tRec))
          .limit(1)
          .return((t) => ({ author: t.author })),
        db
          .select('forum_reply')
          .where((r) => r.thread.eq(tRec))
          .orderBy((r) => r.created_at, 'ASC')
          .return((r) => ({
            id: r.id,
            parent: r.parent,
            author: r.author,
            created_at: r.created_at,
            votes: r.votes,
            is_solution: r.is_solution,
            body: r.body
          })),
        db
          .select('forum_thread')
          .where((t) => t.num.ne(''))
          .return((t) => ({ id: t.id, num: t.num })),
        db
          .select('user')
          .where((u) => u.handle.ne(''))
          .return((u) => ({ id: u.id, handle: u.handle }))
      ),
      user
        ? getUserEdgeTargetIds('voted', user.id, 'forum_reply')
        : Promise.resolve(new Set<string>())
    ])

  const threadRow = threadRows[0]
  const authorRecs = new Map<string, (typeof replyRows)[number]['author']>()
  if (threadRow?.author) {
    authorRecs.set(idStr(threadRow.author), threadRow.author)
  }
  for (const row of replyRows) {
    if (row.author) authorRecs.set(idStr(row.author), row.author)
  }
  const replyRecs = replyRows.map((r) => r.id)

  const [memberRows, reactionRows] = await db.batch(
    authorRecs.size > 0
      ? db
          .select('user')
          .where((u) => u.id.inside([...authorRecs.values()]))
          .return((u) => ({
            id: u.id,
            name: u.name,
            handle: u.handle,
            role: u.role,
            avatar: u.avatar,
            online: u.online,
            illustrated: u.illustrated
          }))
      : db
          .select('user')
          .limit(0)
          .return((u) => ({
            id: u.id,
            name: u.name,
            handle: u.handle,
            role: u.role,
            avatar: u.avatar,
            online: u.online,
            illustrated: u.illustrated
          })),
    replyRecs.length > 0
      ? db
          .select('reacted')
          .where((r) => r.out.inside(replyRecs as never))
          .return((r) => ({ in: r.in, out: r.out, emoji: r.emoji }))
      : db
          .select('reacted')
          .limit(0)
          .return((r) => ({ in: r.in, out: r.out, emoji: r.emoji }))
  )

  const reactionsByReply = new Map<
    string,
    Array<{ in?: unknown; emoji: string }>
  >()
  for (const r of reactionRows) {
    const rid = idStr(r.out)
    const list = reactionsByReply.get(rid) ?? []
    list.push({ in: r.in, emoji: r.emoji })
    reactionsByReply.set(rid, list)
  }

  const members: Record<string, ReplyMemberView> = buildUserMap(memberRows)
  const byId = new Map<string, ReplyNodeData>()
  const roots: ReplyNodeData[] = []

  for (const row of replyRows) {
    const rid = idStr(row.id)
    const paragraphs = row.body
      ? row.body
          .split(LINE_SPLIT_RE)
          .map((line) => line.trim())
          .filter(Boolean)
      : []
    byId.set(rid, {
      id: rid,
      authorId: idStr(row.author),
      time: formatRelativeTime(row.created_at),
      createdAt: toSec(row.created_at),
      votes: Number(row.votes ?? 0),
      upvoted: votedIds.has(rid),
      isSolution: Boolean(row.is_solution),
      paragraphs,
      reactions: aggregateReactions(reactionsByReply.get(rid), user?.id, idStr),
      children: []
    })
  }

  for (const row of replyRows) {
    const node = byId.get(idStr(row.id))
    if (!node) continue
    const parentId = row.parent ? idStr(row.parent) : ''
    if (parentId) {
      const parent = byId.get(parentId)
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
    totalReplies: replyRows.length,
    replies: roots,
    members,
    refs: {
      threadIdByNum: new Map(
        threadNumRows.map((t) => [t.num, idStr(t.id)])
      ),
      memberIdByHandle: new Map(
        handleRows.map((h) => [h.handle.toLowerCase(), idStr(h.id)])
      )
    }
  }
}
