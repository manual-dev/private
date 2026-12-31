import { RecordId, getSession, idStr, surql, toggleEdge } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleSocialLike({
  data
}: ActionContext): Promise<void> {
  const postId =
    typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return

  const db = await getSession()
  const postRec = new RecordId('social_post', postId)

  await db
    .query(surql`
      IF count(SELECT id FROM reacted WHERE in = $auth.id AND out = ${postRec} AND emoji = '❤️') > 0 {
        DELETE reacted WHERE in = $auth.id AND out = ${postRec} AND emoji = '❤️';
        UPDATE ${postRec} SET likes = math::max([0, likes - 1]);
      } ELSE {
        RELATE $auth.id->reacted->${postRec} SET emoji = '❤️';
        UPDATE ${postRec} SET likes += 1;
      };
    `)
    .collect()
}

export async function toggleSocialSave({
  data
}: ActionContext): Promise<void> {
  const postId =
    typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return

  await toggleEdge('bookmarked', new RecordId('social_post', postId))
}

export async function toggleSocialRepost({
  data
}: ActionContext): Promise<void> {
  const postId =
    typeof data.postId === 'string' ? idStr(data.postId) : ''
  if (!postId) return

  const db = await getSession()
  const postRec = new RecordId('social_post', postId)
  await db
    .query(surql`UPDATE ${postRec} SET reposts += 1`)
    .collect()
}
