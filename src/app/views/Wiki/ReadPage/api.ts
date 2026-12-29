import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export async function verifyWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) {
    return
  }

  await sql`
    UPDATE wiki_pages SET status = 'verified', updated_at = ${todayIso()}
    WHERE id = ${pageId}
  `
}
