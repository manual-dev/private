import { sql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleSocialLike({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await sql`
    UPDATE social_posts
    SET likes = CASE WHEN liked = 1 THEN MAX(0, likes - 1) ELSE likes + 1 END,
        liked = CASE WHEN liked = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}

export async function toggleSocialSave({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await sql`
    UPDATE social_posts
    SET saved = CASE WHEN saved = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}

export async function toggleSocialRepost({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await sql`
    UPDATE social_posts
    SET reposts = CASE WHEN reposted = 1 THEN MAX(0, reposts - 1) ELSE reposts + 1 END,
        reposted = CASE WHEN reposted = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}
