import { surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const BLOG_CURRENT_USER_ID = 'nina'

export async function toggleBlogLike({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await surql`
    UPDATE type::record('blog_post', ${postId})
    SET likes = (likes ?? 0) + 1
  `
}

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await surql`
    UPDATE type::record('blog_post', ${postId})
    SET saved = !(saved ?? false)
  `
}

export async function submitBlogComment({
  data
}: ActionContext): Promise<void> {
  const postId =
    typeof data.postId === 'string' ? data.postId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!postId || !text) {
    return
  }

  const [rows] = await surql<{ sort_order?: number }>`
    SELECT sort_order FROM blog_comment
    WHERE post_id = ${postId}
    ORDER BY sort_order DESC
    LIMIT 1
  `
  const nextOrder = (rows?.[0]?.sort_order ?? 0) + 1
  const id = `bc-${Date.now().toString(36)}`
  await surql`
    CREATE type::record('blog_comment', ${id}) CONTENT {
      post_id: ${postId},
      post: type::record('blog_post', ${postId}),
      author_id: ${BLOG_CURRENT_USER_ID},
      author: type::record('user', ${BLOG_CURRENT_USER_ID}),
      time_label: 'Just now',
      sort_order: ${nextOrder},
      text: ${text},
      likes: 0,
      created_at: time::unix(time::now())
    }
  `
}
