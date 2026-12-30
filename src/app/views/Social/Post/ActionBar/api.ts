import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleSocialLike({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId =
    typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const postRec = new RecordId('social_post', postId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM reacted
      WHERE in = ${uRec} AND out = ${postRec} AND emoji = '❤️'
      LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE reacted WHERE in = ${uRec} AND out = ${postRec} AND emoji = '❤️';
        UPDATE ${postRec} SET likes = math::max([0, likes - 1]);
      `)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${uRec}->reacted->${postRec} SET emoji = '❤️';
        UPDATE ${postRec} SET likes += 1;
      `)
      .collect()
  }
}

export async function toggleSocialSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId =
    typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const postRec = new RecordId('social_post', postId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${uRec} AND out = ${postRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${uRec} AND out = ${postRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${uRec}->bookmarked->${postRec}`)
      .collect()
  }
}

export async function toggleSocialRepost({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId =
    typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return

  const db = await getSession()
  const postRec = new RecordId('social_post', postId)
  await db
    .query(surql`UPDATE ${postRec} SET reposts += 1`)
    .collect()
}
