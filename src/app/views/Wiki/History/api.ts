import { RecordId, and, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function restoreWikiRevision({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  const revId = str(data.revId)
  if (!pageId || !revId) return

  const db = await getOrm()
  const pageRec = new RecordId('wiki_page', pageId)
  const authorRec = new RecordId('user', user.id)

  const [[page], [rev], orderRows] = await db.batch(
    db.select(pageRec).return((p) => ({ body: p.body })),
    db
      .select('wiki_revision')
      .where((r) => and(r.page.eq(pageRec), r.rev_id.eq(revId)))
      .limit(1)
      .return((r) => ({ body: r.body })),
    db
      .select('wiki_revision')
      .where((r) => r.page.eq(pageRec))
      .return((r) => ({ rev_order: r.rev_order }))
  )
  if (!page || !rev || !rev.body) return

  const maxOrder = orderRows.reduce(
    (max, r) => Math.max(max, Number(r.rev_order ?? 0)),
    0
  )
  const nextOrder = maxOrder + 1
  const nextRevId = `r${nextOrder}`
  const now = new Date()

  await db.update(pageRec).set({
    body: rev.body,
    updated_at: now,
    rev: nextOrder
  })
  await db
    .create('wiki_revision', `${pageId}_${nextRevId}`)
    .content({
      rev_id: nextRevId,
      page: pageRec,
      rev_order: nextOrder,
      author: authorRec,
      note: `Restored ${revId}`,
      body: rev.body,
      created_at: now
    })
  await db
    .relate('edited', authorRec, pageRec)
    .set({
      summary: `Restored ${revId}`,
      rev: nextOrder,
      created_at: now
    })
}
