import { RecordId, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleProfileFollow({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const memberId =
    typeof data.memberId === 'string' ? idStr(data.memberId) : ''
  if (!memberId) return

  await toggleUserEdge('follows', user.id, new RecordId('user', memberId))
}
