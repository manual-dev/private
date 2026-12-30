import { asRoot, recordId, surql, surqlOne } from '#database'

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

  const pageRec = recordId('wiki_page', pageId)
  const authorRec = recordId('user', CURRENT_USER_ID)
  const [[page], [rev]] = await Promise.all([
    surqlOne<{
      body: string
    }>`SELECT body FROM ${pageRec} LIMIT 1`,
    surqlOne<{
      body: string
    }>`SELECT body FROM wiki_revision WHERE page_id = ${pageId} AND rev_id = ${revId} LIMIT 1`
  ])
  if (!page || !rev || !rev.body) {
    return
  }

  const [revRows] = await surql<{ rev_order?: number }>`
    SELECT rev_order FROM wiki_revision WHERE page_id = ${pageId}
  `
  const maxOrder = revRows.reduce(
    (max, r) => Math.max(max, Number(r.rev_order ?? 0)),
    0
  )
  const nextOrder = maxOrder + 1
  const nextRevId = `r${nextOrder}`
  const date = todayIso()

  await asRoot(async () => {
    await surql`
      UPDATE wiki_revision SET body = ${page.body}
      WHERE page_id = ${pageId} AND rev_order = ${maxOrder} AND body = ''
    `
    await surql`
      UPDATE ${pageRec} SET body = ${rev.body}, updated_at = ${date}, rev = ${nextOrder}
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
        note: ${`Restored ${revId}`},
        body: ''
      }
    `
    await surql`RELATE ${authorRec}->edited->${pageRec} SET summary = ${`Restored ${revId}`}, rev = ${nextOrder}`
  })
}
