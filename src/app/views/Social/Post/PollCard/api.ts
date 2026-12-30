import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function voteSocialPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId =
    typeof data.postId === 'string' ? idStr(data.postId.trim()) : ''
  const optionId =
    typeof data.optionId === 'string' ? data.optionId.trim() : ''
  if (!postId || !optionId) return

  const db = await getSession()
  const postRec = new RecordId('social_post', postId)
  const meRec = new RecordId('user', user.id)
  const [polls] = await db
    .query<[Array<{ id: RecordId; options?: Array<{ id: string }> }>]>(surql`
      SELECT id, options FROM social_poll WHERE post = ${postRec} LIMIT 1
    `)
    .collect()
  const poll = polls?.[0]
  if (!poll || !poll.options?.some((o) => o.id === optionId)) return

  await db
    .query(surql`
      IF count(SELECT id FROM voted WHERE in = ${meRec} AND out = ${poll.id}) > 0 {
        UPDATE voted SET option_id = ${optionId} WHERE in = ${meRec} AND out = ${poll.id};
      } ELSE {
        RELATE ${meRec}->voted->${poll.id} SET option_id = ${optionId};
      };
    `)
    .collect()
}
