import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function verifyWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(
    typeof data.pageId === 'string' ? data.pageId.trim() : ''
  )
  if (!pageId) return

  const db = await getSession()
  await db
    .query(surql`
      UPDATE ${new RecordId('wiki_page', pageId)}
      SET status = 'verified', updated_at = ${new Date()}
    `)
    .collect()
}
