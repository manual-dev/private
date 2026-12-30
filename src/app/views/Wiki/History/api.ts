import { RecordId, getSession, idStr, surql } from '#database'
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

  const db = await getSession()
  const pageRec = new RecordId('wiki_page', pageId)
  const authorRec = new RecordId('user', user.id)

  const [pageRows, revRows, orderRows] = await db
    .query<
      [
        Array<{ body: string }>,
        Array<{ body: string }>,
        Array<{ rev_order?: number }>
      ]
    >(surql`
      SELECT body FROM ${pageRec} LIMIT 1;
      SELECT body FROM wiki_revision WHERE page = ${pageRec} AND rev_id = ${revId} LIMIT 1;
      SELECT rev_order FROM wiki_revision WHERE page = ${pageRec};
    `)
    .collect()

  const page = pageRows?.[0]
  const rev = revRows?.[0]
  if (!page || !rev || !rev.body) return

  const maxOrder = (orderRows ?? []).reduce(
    (max, r) => Math.max(max, Number(r.rev_order ?? 0)),
    0
  )
  const nextOrder = maxOrder + 1
  const nextRevId = `r${nextOrder}`
  const now = new Date()

  await db
    .query(surql`
      UPDATE ${pageRec}
      SET body = ${rev.body}, updated_at = ${now}, rev = ${nextOrder};
      CREATE ${new RecordId('wiki_revision', `${pageId}_${nextRevId}`)} CONTENT {
        rev_id: ${nextRevId},
        page: ${pageRec},
        rev_order: ${nextOrder},
        author: ${authorRec},
        note: ${`Restored ${revId}`},
        body: ${rev.body},
        created_at: ${now}
      };
      RELATE ${authorRec}->edited->${pageRec} SET summary = ${`Restored ${revId}`}, rev = ${nextOrder};
    `)
    .collect()
}
