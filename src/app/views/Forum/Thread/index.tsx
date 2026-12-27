import { getContext } from '#context'
import { INITIAL_THREADS } from '../threads.ts'
import { ForumLayout } from '../layout.tsx'
import { parseForumQuery } from '../query.ts'
import NotFoundView from '../../NotFound/index.tsx'

export const route = '/forum/:id'

export function ForumThreadView() {
  const ctx = getContext()
  const threadId = ctx.params?.id ?? ''
  const thread = INITIAL_THREADS.find((t) => t.id === threadId)

  if (!thread) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  const query = parseForumQuery()

  return (
    <ForumLayout
      activeThread={thread}
      query={query}
      isRouteThread
    />
  )
}

export default ForumThreadView
