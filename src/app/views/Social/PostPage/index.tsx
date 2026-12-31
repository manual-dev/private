import { getContext } from '#context'
import { RecordId, getOrm, idStr } from '#db'

import { SocialLayout } from '../layout.tsx'

export const route = '/social/post/:id'

export async function SocialPostView() {
  const ctx = getContext()
  const postId = idStr(decodeURIComponent(ctx.params.id ?? ''))
  if (!postId) {
    ctx.statusCode = 404
    return <SocialLayout mode='post' />
  }
  const db = await getOrm()
  const [row] = await db
    .select(new RecordId('social_post', postId))
    .return((p) => ({ id: p.id }))
  if (!row) {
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
