import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export async function restoreWikiRevision({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  const revId = str(data.revId)
  if (!pageId || !revId) {
    return
  }

  const [[pageRows], [revRows]] = await Promise.all([
    sql<{
      body: string
    }>`SELECT body FROM wiki_pages WHERE id = ${pageId} LIMIT 1`,
    sql<{
      body: string
    }>`SELECT body FROM wiki_revisions WHERE page_id = ${pageId} AND id = ${revId} LIMIT 1`
  ])
  if (!pageRows[0] || !revRows[0] || !revRows[0].body) {
    return
  }

  const [maxRows] = await sql<{ max_order: number | null }>`
    SELECT MAX(rev_order) AS max_order FROM wiki_revisions WHERE page_id = ${pageId}
  `
  const maxOrder = Number(maxRows[0]?.max_order ?? 0)
  const nextOrder = maxOrder + 1
  const date = todayIso()

  await sql`
    UPDATE wiki_revisions SET body = ${pageRows[0].body}
    WHERE page_id = ${pageId} AND rev_order = ${maxOrder} AND body = ''
  `
  await sql`
    UPDATE wiki_pages SET body = ${revRows[0].body}, updated_at = ${date}
    WHERE id = ${pageId}
  `
  await sql`
    INSERT INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body)
    VALUES (${`r${nextOrder}`}, ${pageId}, ${nextOrder}, ${date}, ${CURRENT_USER_ID}, ${`Restored ${revId}`}, '')
  `
}
