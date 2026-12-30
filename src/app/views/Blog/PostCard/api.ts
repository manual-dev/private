import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await sql`
    UPDATE blog_posts
    SET saved = CASE WHEN saved = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}
