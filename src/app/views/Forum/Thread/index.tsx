import { getContext } from '#context'
import { sql } from '#database'

import NotFoundView from '../../NotFound/index.tsx'
import { ForumLayout } from '../layout.tsx'

export const route = '/forum/:id'

export async function ForumThreadView() {
  const ctx = getContext()
  const threadId = ctx.params?.id ?? ''
  const [rows, err] = await sql<{ id: string }>`
    SELECT id FROM forum_threads WHERE id = ${threadId} LIMIT 1
  `
  if (err) {
    throw err
  }

  if (rows.length === 0) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ForumLayout />
}

export default ForumThreadView
