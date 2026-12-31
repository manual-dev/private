import { RecordId, and, getOrm, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleBlogLike({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const postId = idStr(typeof data.postId === 'string' ? data.postId : '')
  if (!postId) return

  const db = await getOrm()
  const meRec = new RecordId('user', user.id)
  const postRec = new RecordId('blog_post', postId)

  const existing = await db
    .select('reacted')
    .where((r) =>
      and(
        r.in.eq(meRec),
        r.out.eq(postRec as never),
        r.emoji.eq('heart')
      )
    )
    .limit(1)
    .return((r) => ({ id: r.id }))

  if (existing.length > 0) {
    await db
      .delete('reacted')
      .where((r) =>
        and(
          r.in.eq(meRec),
          r.out.eq(postRec as never),
          r.emoji.eq('heart')
        )
      )
  } else {
    await db.relate('reacted', meRec, postRec).set({ emoji: 'heart' })
  }
}

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const postId = idStr(typeof data.postId === 'string' ? data.postId : '')
  if (!postId) return
  await toggleUserEdge('bookmarked', user.id, new RecordId('blog_post', postId))
}

export async function submitBlogComment({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId = idStr(
    typeof data.postId === 'string' ? data.postId.trim() : ''
  )
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!postId || !text) return

  const db = await getOrm()
  const postRec = new RecordId('blog_post', postId)
  const meRec = new RecordId('user', user.id)

  const [last] = await db
    .select('blog_comment')
    .where((c) => c.post.eq(postRec))
    .orderBy('sort_order', 'DESC')
    .limit(1)
    .return((c) => ({ sort_order: c.sort_order }))

  await db.create('blog_comment', `bc-${Date.now().toString(36)}`).content({
    post: postRec,
    author: meRec,
    body: text,
    likes: 0,
    sort_order: (last?.sort_order ?? 0) + 1,
    created_at: new Date()
  })
}
