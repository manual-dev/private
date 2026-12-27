import { INITIAL_THREADS } from './threads.ts'
import { filterForumThreads, ForumLayout } from './layout.tsx'
import { parseForumQuery } from './query.ts'

export const route = '/forum'

export function ForumView() {
  const query = parseForumQuery()
  const filtered = filterForumThreads(INITIAL_THREADS, query)
  const initialThread = filtered[0] ?? INITIAL_THREADS[0]

  return (
    <ForumLayout
      activeThread={initialThread}
      query={query}
      isRouteThread={false}
    />
  )
}

export default ForumView
