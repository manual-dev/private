import { surql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleSocialLike({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await surql`
    UPDATE type::record('social_post', ${postId})
    SET likes = IF (liked ?? false) { math::max([0, (likes ?? 0) - 1]) } ELSE { (likes ?? 0) + 1 },
        liked = !(liked ?? false)
  `
}

export async function toggleSocialSave({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await surql`
    UPDATE type::record('social_post', ${postId})
    SET saved = !(saved ?? false)
  `
}

export async function toggleSocialRepost({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await surql`
    UPDATE type::record('social_post', ${postId})
    SET reposts = IF (reposted ?? false) { math::max([0, (reposts ?? 0) - 1]) } ELSE { (reposts ?? 0) + 1 },
        reposted = !(reposted ?? false)
  `
}
