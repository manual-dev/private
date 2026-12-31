import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function saveWikiRevision({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(
    typeof data.pageId === 'string' ? data.pageId.trim() : ''
  )
  const rawNote =
    typeof data.note === 'string' ? data.note.trim() : ''
  const note = rawNote.slice(0, 200) || 'Saved revision'
  if (!pageId) return

  const db = await getOrm()
  const pageRec = new RecordId('wiki_page', pageId)
  const authorRec = new RecordId('user', user.id)

  const [[page], revRows] = await db.batch(
    db.select(pageRec).return((p) => ({ title: p.title, body: p.body })),
    db
      .select('wiki_revision')
      .where((r) => r.page.eq(pageRec))
      .return((r) => ({ rev_order: r.rev_order }))
  )
  if (!page) return

  const rawTitle =
    typeof data.title === 'string' ? data.title.trim() : ''
  const nextTitle = rawTitle.slice(0, 140) || page.title
  const nextBody =
    typeof data.body === 'string' && data.body.length <= 100000
      ? data.body
      : (page.body ?? '')
  const maxOrder = revRows.reduce(
    (max, r) => Math.max(max, Number(r.rev_order ?? 0)),
    0
  )
  const nextOrder = maxOrder + 1
  const nextRevId = `r${nextOrder}`
  const now = new Date()

  await db.update(pageRec).set({
    title: nextTitle,
    body: nextBody,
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
      note,
      body: nextBody,
      created_at: now
    })
  await db
    .relate('edited', authorRec, pageRec)
    .set({ summary: note, rev: nextOrder, created_at: now })
}
