import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleBlogLike({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId = idStr(typeof data.postId === 'string' ? data.postId : '')
  if (!postId) return

  const db = await getSession()
  const meRec = new RecordId('user', user.id)
  const postRec = new RecordId('blog_post', postId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${meRec} AND out = ${postRec} AND emoji = 'heart'
      LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted WHERE in = ${meRec} AND out = ${postRec} AND emoji = 'heart'
      `)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${meRec}->reacted->${postRec} SET emoji = 'heart'
      `)
      .collect()
  }
}

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId = idStr(typeof data.postId === 'string' ? data.postId : '')
  if (!postId) return

  const db = await getSession()
  const meRec = new RecordId('user', user.id)
  const postRec = new RecordId('blog_post', postId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${postRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${postRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${meRec}->bookmarked->${postRec}`)
      .collect()
  }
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

  const db = await getSession()
  const postRec = new RecordId('blog_post', postId)
  const meRec = new RecordId('user', user.id)

  const [rows] = await db
    .query<[Array<{ sort_order?: number }>]>(surql`
      SELECT sort_order FROM blog_comment
      WHERE post = ${postRec}
      ORDER BY sort_order DESC
      LIMIT 1
    `)
    .collect()
  const nextOrder = Number(rows?.[0]?.sort_order ?? 0) + 1
  const id = `bc-${Date.now().toString(36)}`

  await db
    .query(surql`
      CREATE ${new RecordId('blog_comment', id)} CONTENT {
        post: ${postRec},
        author: ${meRec},
        body: ${text},
        likes: 0,
        sort_order: ${nextOrder}
      }
    `)
    .collect()
}
