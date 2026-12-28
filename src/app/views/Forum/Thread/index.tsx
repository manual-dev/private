import { getContext } from '#context'
import NotFoundView from '../../NotFound/index.tsx'
import { ForumLayout } from '../layout.tsx'
import { threadExists } from '../queries.ts'
import { parseForumQuery } from '../query.ts'

export const route = '/forum/:id'

export async function ForumThreadView() {
  const ctx = getContext()
  const threadId = ctx.params?.id ?? ''

  if (!(await threadExists(threadId))) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  const query = parseForumQuery()

  return (
    <ForumLayout
      threadId={threadId}
      query={query}
      isRouteThread
    />
  )
}

export default ForumThreadView
