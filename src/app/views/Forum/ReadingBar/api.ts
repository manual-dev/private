import { sql } from '#database'
import type { ActionContext } from '../../../../framework/jsx.ts'

export async function toggleThreadWatch({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) return

  await sql`
    UPDATE forum_threads
    SET watching = CASE WHEN watching = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}

export async function toggleThreadBookmark({ data }: ActionContext): Promise<void> {
  const threadId = typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) return

  await sql`
    UPDATE forum_threads
    SET saved = CASE WHEN saved = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}
