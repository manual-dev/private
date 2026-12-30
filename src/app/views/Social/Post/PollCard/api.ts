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
  const [rows] = await db
    .query<
      [
        Array<{
          poll?: {
            question: string
            closesIn: string
            options: Array<{ id: string; label: string; votes: number }>
          } | null
        }>
      ]
    >(surql`SELECT poll FROM ${postRec} LIMIT 1`)
    .collect()
  const poll = rows?.[0]?.poll
  if (!poll || !Array.isArray(poll.options)) return

  const nextOptions = poll.options.map((opt) =>
    opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
  )
  await db
    .query(surql`UPDATE ${postRec} SET poll = ${{ ...poll, options: nextOptions }}`)
    .collect()
}
