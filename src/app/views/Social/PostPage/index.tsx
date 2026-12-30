import { getContext } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'

import { SocialLayout } from '../layout.tsx'

export const route = '/social/post/:id'

export async function SocialPostView() {
  const ctx = getContext()
  const postId = idStr(decodeURIComponent(ctx.params.id ?? ''))
  if (!postId) {
    ctx.statusCode = 404
    return <SocialLayout mode='post' />
  }
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM ${new RecordId('social_post', postId)} LIMIT 1
    `)
    .collect()
  if (!rows || rows.length === 0) {
    ctx.statusCode = 404
    return <SocialLayout mode='post' />
  }
  return (
    <SocialLayout
      mode='post'
      postId={postId}
    />
  )
}

export default SocialPostView
