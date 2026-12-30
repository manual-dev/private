import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function verifyWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId =
    typeof data.pageId === 'string' ? data.pageId.trim() : ''
  if (!pageId) return

  const date = new Date().toISOString().slice(0, 10)
  await sql`
    UPDATE wiki_pages SET status = 'verified', updated_at = ${date}
    WHERE id = ${pageId}
  `
}
