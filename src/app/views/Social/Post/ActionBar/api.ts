import { RecordId, and, getOrm, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleSocialLike({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const postId = typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return

  const db = await getOrm()
  const meRec = new RecordId('user', user.id)
  const postRec = new RecordId('social_post', postId)

  const existing = await db
    .select('reacted')
    .where((r) =>
      and(r.in.eq(meRec), r.out.eq(postRec as never), r.emoji.eq('❤️'))
    )
    .limit(1)
    .return((r) => ({ id: r.id }))

  if (existing.length > 0) {
    await db
      .delete('reacted')
      .where((r) =>
        and(r.in.eq(meRec), r.out.eq(postRec as never), r.emoji.eq('❤️'))
      )
    const [cur] = await db
      .select(postRec)
      .return((p) => ({ likes: p.likes }))
    await db
      .update(postRec)
      .set({ likes: Math.max(0, (cur?.likes ?? 1) - 1) })
  } else {
    await db.relate('reacted', meRec, postRec).set({ emoji: '❤️' })
    await db.update(postRec).set({ likes: { '+=': 1 } })
  }
}

export async function toggleSocialSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const postId = typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return
  await toggleUserEdge('bookmarked', user.id, new RecordId('social_post', postId))
}

export async function toggleSocialRepost({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return
  const db = await getOrm()
  await db
    .update('social_post', postId)
    .set({ reposts: { '+=': 1 } })
}
