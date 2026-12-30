import { RecordId, getSession, idStr, surql } from '#database'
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

  const db = await getSession()
  const pageRec = new RecordId('wiki_page', pageId)
  const authorRec = new RecordId('user', user.id)

  const [pageRows, revRows] = await db
    .query<
      [
        Array<{ title: string; body?: string }>,
        Array<{ rev_order?: number }>
      ]
    >(surql`
      SELECT title, body FROM ${pageRec} LIMIT 1;
      SELECT rev_order FROM wiki_revision WHERE page = ${pageRec};
    `)
    .collect()

  const page = pageRows?.[0]
  if (!page) return

  const rawTitle =
    typeof data.title === 'string' ? data.title.trim() : ''
  const nextTitle = rawTitle.slice(0, 140) || page.title
  const nextBody =
    typeof data.body === 'string' && data.body.length <= 100000
      ? data.body
      : (page.body ?? '')
  const maxOrder = (revRows ?? []).reduce(
    (max, r) => Math.max(max, Number(r.rev_order ?? 0)),
    0
  )
  const nextOrder = maxOrder + 1
  const nextRevId = `r${nextOrder}`
  const now = new Date()

  await db
    .query(surql`
      UPDATE ${pageRec}
      SET title = ${nextTitle}, body = ${nextBody}, updated_at = ${now}, rev = ${nextOrder};
      CREATE ${new RecordId('wiki_revision', `${pageId}_${nextRevId}`)} CONTENT {
        rev_id: ${nextRevId},
        page: ${pageRec},
        rev_order: ${nextOrder},
        author: ${authorRec},
        note: ${note},
        body: ${nextBody},
        created_at: ${now}
      };
      RELATE ${authorRec}->edited->${pageRec} SET summary = ${note}, rev = ${nextOrder};
    `)
    .collect()
}
