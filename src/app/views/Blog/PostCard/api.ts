import { surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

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
