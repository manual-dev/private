import { surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleProfileFollow({
  data
}: ActionContext): Promise<void> {
  const memberId =
    typeof data.memberId === 'string' ? data.memberId : ''
  if (!memberId) {
    return
  }
  await surql`
    UPDATE type::record('user', ${memberId})
    SET following = !(following ?? false)
  `
}
