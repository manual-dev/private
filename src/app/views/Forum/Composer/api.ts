import { RecordId, getOrm, idStr, toRecordId } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function getForumComposerUser(): Promise<{
  id: string
  name: string
  avatar: string
} | null> {
  const user = await getCurrentUser()
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatar
  }
}

export async function postReply({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadRec = toRecordId(
    'forum_thread',
    typeof data.threadId === 'string' ? data.threadId : ''
  )
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  const parentRec =
    typeof data.parentId === 'string' && data.parentId.trim()
      ? toRecordId('forum_reply', data.parentId) ?? undefined
      : undefined

  if (!threadRec || !body) return

  const authorRec = new RecordId('user', idStr(user.id))
  const db = await getOrm()

  const [created] = await db.create('forum_reply').content({
    thread: threadRec,
    parent: parentRec,
    author: authorRec,
    body,
    is_solution: false,
    votes: 0,
    sort_order: 0,
    created_at: new Date()
  })

  if (!created) return
  const replyRec = created.id
  await db.batch(
    db.relate('replied_to', replyRec, parentRec ?? threadRec),
    db.relate('voted', authorRec, replyRec)
  )
}
