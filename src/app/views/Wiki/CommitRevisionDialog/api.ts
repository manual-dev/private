import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

export async function saveWikiRevision({
  data
}: ActionContext): Promise<void> {
  const pageId =
    typeof data.pageId === 'string' ? data.pageId.trim() : ''
  const rawNote =
    typeof data.note === 'string' ? data.note.trim() : ''
  const note = rawNote.slice(0, 200) || 'Saved revision'
  if (!pageId) return

  const [pages] = await sql<{ title: string; body: string }>`
    SELECT title, body FROM wiki_pages WHERE id = ${pageId} LIMIT 1
  `
  if (!pages[0]) return

  const rawTitle =
    typeof data.title === 'string' ? data.title.trim() : ''
  const nextTitle = rawTitle.slice(0, 140) || pages[0].title
  const nextBody =
    typeof data.body === 'string' && data.body.length <= 100000
      ? data.body
      : pages[0].body
  const [revRows] = await sql<{
    max_order: number | null
    cnt: number
  }>`
    SELECT MAX(rev_order) AS max_order, COUNT(*) AS cnt FROM wiki_revisions WHERE page_id = ${pageId}
  `
  const nextOrder = Number(revRows[0]?.max_order ?? 0) + 1
  const prevRevId = `r${nextOrder}`
  const date = new Date().toISOString().slice(0, 10)

  await sql`
    UPDATE wiki_revisions SET body = ${pages[0].body}
    WHERE page_id = ${pageId} AND rev_order = ${Number(revRows[0]?.max_order ?? 0)} AND body = ''
  `
  await sql`
    UPDATE wiki_pages SET title = ${nextTitle}, body = ${nextBody}, updated_at = ${date}
    WHERE id = ${pageId}
  `
  await sql`
    INSERT INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body)
    VALUES (${prevRevId}, ${pageId}, ${nextOrder}, ${date}, ${CURRENT_USER_ID}, ${note}, '')
  `
}
