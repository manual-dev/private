import {
  RecordId,
  idStr,
  listUserSummaries,
  toggleUserEdge,
  type UserSummary
} from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export type HeroAuthor = Pick<
  UserSummary,
  'id' | 'name' | 'avatar' | 'illustrated'
>

export async function getBlogAuthors(): Promise<Record<string, HeroAuthor>> {
  return listUserSummaries()
}

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const postId = idStr(typeof data.postId === 'string' ? data.postId : '')
  if (!postId) return
  await toggleUserEdge('bookmarked', user.id, new RecordId('blog_post', postId))
}
