import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleProfileFollow({
  data
}: ActionContext): Promise<void> {
  const memberId = typeof data.memberId === 'string' ? data.memberId : ''
  if (!memberId) {
    return
  }
  await sql`
    UPDATE social_members
    SET following = CASE WHEN following = 1 THEN 0 ELSE 1 END
    WHERE id = ${memberId}
  `
}
