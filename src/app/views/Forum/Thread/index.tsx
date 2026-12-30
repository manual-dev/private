import { getContext } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'

import NotFoundView from '../../NotFound/index.tsx'
import { ForumLayout } from '../layout.tsx'

export const route = '/forum/:id'

export async function ForumThreadView() {
  const ctx = getContext()
  const threadId = idStr(ctx.params?.id ?? '')
  if (!threadId) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM ${new RecordId('forum_thread', threadId)} LIMIT 1
    `)
    .collect()

  if (!rows || rows.length === 0) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ForumLayout />
}

export default ForumThreadView
