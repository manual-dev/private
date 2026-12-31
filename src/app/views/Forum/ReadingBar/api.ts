import { and, getOrm, idStr, toggleUserEdge, toRecordId } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface ForumReadingBarMeta {
  id: string
  num: string
  title: string
  channel: string
  channelLabel: string
  solved: boolean
  saved: boolean
  watching: boolean
}

export async function getForumReadingBarMeta(
  id: string
): Promise<ForumReadingBarMeta | null> {
  const tRec = toRecordId('forum_thread', id)
  if (!tRec) return null
  const [user, db] = await Promise.all([getCurrentUser(), getOrm()])
  const meRec = user ? toRecordId('user', user.id) : null

  const [threadRows, bookmarkedRows, subRows] = await db.batch(
    db
      .select('forum_thread')
      .where((t) => t.id.eq(tRec))
      .limit(1)
      .return((t) => ({
        id: t.id,
        num: t.num,
        title: t.title,
        board: t.board,
        solved: t.solved
      })),
    meRec
      ? db
          .select('bookmarked')
          .where((b) => and(b.in.eq(meRec as never), b.out.eq(tRec as never)))
          .limit(1)
          .return((b) => ({ id: b.id }))
      : db.select('bookmarked').limit(0).return((b) => ({ id: b.id })),
    meRec
      ? db
          .select('subscribes')
          .where((s) => and(s.in.eq(meRec as never), s.out.eq(tRec as never)))
          .limit(1)
          .return((s) => ({ id: s.id }))
      : db.select('subscribes').limit(0).return((s) => ({ id: s.id }))
  )

  const row = threadRows[0]
  if (!row) return null

  const [board] = await db
    .select('forum_board')
    .where((b) => b.id.eq(row.board))
    .limit(1)
    .return((b) => ({ slug: b.slug, name: b.name }))

  const tid = idStr(row.id)
  return {
    id: tid,
    num: row.num || `#${tid}`,
    title: row.title,
    channel: board?.slug || idStr(row.board),
    channelLabel: board?.name || board?.slug || 'general',
    solved: Boolean(row.solved),
    saved: bookmarkedRows.length > 0,
    watching: subRows.length > 0
  }
}

export async function toggleThreadWatch({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  if (!threadRec) return
  await toggleUserEdge('subscribes', user.id, threadRec)
}

export async function toggleThreadBookmark({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  if (!threadRec) return
  await toggleUserEdge('bookmarked', user.id, threadRec)
}
