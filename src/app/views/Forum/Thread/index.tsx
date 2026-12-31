import { getContext } from '#context'
import { getOrm, toRecordId } from '#db'

import NotFoundView from '../../NotFound/index.tsx'
import { ForumLayout } from '../layout.tsx'

export const route = '/forum/:id'

export async function ForumThreadView() {
  const ctx = getContext()
  const threadRec = toRecordId('forum_thread', ctx.params?.id ?? '')
  if (!threadRec) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  const db = await getOrm()
  const [row] = await db
    .select('forum_thread')
    .where((t) => t.id.eq(threadRec))
    .limit(1)
    .return((t) => ({ id: t.id }))

  if (!row) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ForumLayout />
}

export default ForumThreadView
