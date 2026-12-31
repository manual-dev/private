import { RecordId, idStr, toggleEdge } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleProfileFollow({
  data
}: ActionContext): Promise<void> {
  const memberId =
    typeof data.memberId === 'string' ? idStr(data.memberId) : ''
  if (!memberId) return

  await toggleEdge('follows', new RecordId('user', memberId))
}
