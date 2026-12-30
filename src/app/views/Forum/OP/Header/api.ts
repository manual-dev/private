import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../../lib/auth.ts'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadUnread({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!threadId) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const threadRec = new RecordId('forum_thread', threadId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM read_state WHERE in = ${userRec} AND out = ${threadRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE read_state WHERE in = ${userRec} AND out = ${threadRec}`)
      .collect()
  } else {
    await db
      .query(surql`
        RELATE ${userRec}->read_state->${threadRec} SET last_read_at = time::now()
      `)
      .collect()
  }
}
