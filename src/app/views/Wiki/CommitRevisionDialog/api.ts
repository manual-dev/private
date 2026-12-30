import { asRoot, recordId, surql, surqlOne } from '#database'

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

  const pageRec = recordId('wiki_page', pageId)
  const authorRec = recordId('user', CURRENT_USER_ID)
  const [page] = await surqlOne<{ title: string; body?: string }>`
    SELECT title, body FROM ${pageRec} LIMIT 1
  `
  if (!page) return

  const rawTitle =
    typeof data.title === 'string' ? data.title.trim() : ''
  const nextTitle = rawTitle.slice(0, 140) || page.title
  const nextBody =
    typeof data.body === 'string' && data.body.length <= 100000
      ? data.body
      : (page.body ?? '')
  const [revRows] = await surql<{ rev_order?: number }>`
    SELECT rev_order FROM wiki_revision WHERE page_id = ${pageId}
  `
  const maxOrder = revRows.reduce(
    (max, r) => Math.max(max, Number(r.rev_order ?? 0)),
    0
  )
  const nextOrder = maxOrder + 1
  const nextRevId = `r${nextOrder}`
  const date = new Date().toISOString().slice(0, 10)

  await asRoot(async () => {
    await surql`
      UPDATE wiki_revision SET body = ${page.body ?? ''}
      WHERE page_id = ${pageId} AND rev_order = ${maxOrder} AND body = ''
    `
    await surql`
      UPDATE ${pageRec} SET title = ${nextTitle}, body = ${nextBody}, updated_at = ${date}, rev = ${nextOrder}
    `
    await surql`
      CREATE ${recordId('wiki_revision', `${pageId}_${nextRevId}`)} CONTENT {
        rev_id: ${nextRevId},
        page: ${pageRec},
        page_id: ${pageId},
        rev_order: ${nextOrder},
        date: ${date},
        author: ${authorRec},
        author_id: ${CURRENT_USER_ID},
        note: ${note},
        body: ''
      }
    `
    await surql`RELATE ${authorRec}->edited->${pageRec} SET summary = ${note}, rev = ${nextOrder}`
  })
}
