import { RecordId, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const postId = idStr(typeof data.postId === 'string' ? data.postId : '')
  if (!postId) return
  await toggleUserEdge('bookmarked', user.id, new RecordId('blog_post', postId))
}
