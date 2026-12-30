import { surql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

export async function submitSocialReply({
  data
}: ActionContext): Promise<void> {
  const postId =
    typeof data.postId === 'string' ? data.postId.trim() : ''
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!postId || !text) {
    return
  }

  const [rows] = await surql<{ sort_order?: number }>`
    SELECT sort_order FROM social_reply
    WHERE post_id = ${postId}
    ORDER BY sort_order DESC
    LIMIT 1
  `
  const nextOrder = (rows?.[0]?.sort_order ?? 0) + 1
  const id = `r-${Date.now().toString(36)}`
  await surql`
    CREATE type::record('social_reply', ${id}) CONTENT {
      post_id: ${postId},
      post: type::record('social_post', ${postId}),
      author_id: ${CURRENT_USER_ID},
      author: type::record('user', ${CURRENT_USER_ID}),
      time_label: 'Just now',
      sort_order: ${nextOrder},
      text: ${text},
      created_at: time::unix(time::now())
    }
  `
}
