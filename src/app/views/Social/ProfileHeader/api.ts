import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleProfileFollow({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const memberId =
    typeof data.memberId === 'string' ? idStr(data.memberId) : ''
  if (!memberId || memberId === user.id) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const targetRec = new RecordId('user', memberId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM follows WHERE in = ${uRec} AND out = ${targetRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE follows WHERE in = ${uRec} AND out = ${targetRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${uRec}->follows->${targetRec}`)
      .collect()
  }
}
