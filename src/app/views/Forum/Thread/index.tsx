import { getContext } from '#context'
import NotFoundView from '../../NotFound/index.tsx'
import { forumThreadExists } from '../api.ts'
import { ForumLayout } from '../layout.tsx'
import { getForumThreadId } from '../query.ts'

export const route = '/forum/:id'

export async function ForumThreadView() {
  const ctx = getContext()
  const threadId = getForumThreadId()

  if (!(await forumThreadExists(threadId))) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ForumLayout />
}

export default ForumThreadView
