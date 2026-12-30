import { RecordId, getSession, idStr, surql } from '#database'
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

  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  const parentId =
    typeof data.parentId === 'string' && data.parentId.trim()
      ? idStr(data.parentId)
      : null

  if (!threadId || !body) return

  const threadRec = new RecordId('forum_thread', threadId)
  const authorRec = new RecordId('user', user.id)
  const parentRec = parentId ? new RecordId('forum_reply', parentId) : undefined
  const db = await getSession()

  await db
    .query(surql`
      LET $r = (CREATE forum_reply CONTENT {
        thread: ${threadRec},
        parent: ${parentRec},
        author: ${authorRec},
        body: ${body},
        created_at: time::now()
      })[0];
      RELATE $r.id->replied_to->${parentRec ?? threadRec};
      RELATE ${authorRec}->voted->$r.id;
    `)
    .collect()
}
