import { getContext } from '#context'
import { surql } from '#database'

import { SocialLayout } from '../layout.tsx'

export const route = '/social/post/:id'

export async function SocialPostView() {
  const ctx = getContext()
  const postId = decodeURIComponent(ctx.params.id ?? '')
  const [rows, err] = await surql<{ id: string }>`
    SELECT id FROM type::record('social_post', ${postId}) LIMIT 1
  `
  if (err) {
    throw err
  }
  if (rows.length === 0) {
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
