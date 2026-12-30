import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface ForumReadingBarMeta {
  id: string
  num: string
  title: string
  channel: string
  channelLabel: string
  solved: boolean
  saved: boolean
  watching: boolean
}

export async function getForumReadingBarMeta(
  id: string
): Promise<ForumReadingBarMeta | null> {
  const [rows, err] = await sql<{
    id: string
    num: string
    title: string
    channel_id: string
    channel_label: string
    solved: number
    saved: number
    watching: number
  }>`
    SELECT t.id, t.num, t.title, t.channel_id, c.label AS channel_label,
           t.solved, t.saved, t.watching
    FROM forum_threads t
    JOIN forum_channels c ON c.id = t.channel_id
    WHERE t.id = ${id}
    LIMIT 1
  `

  if (err) {
    throw err
  }

  const row = rows[0]

  if (!row) {
    return null
  }

  return {
    id: row.id,
    num: row.num,
    title: row.title,
    channel: row.channel_id,
    channelLabel: row.channel_label,
    solved: row.solved === 1,
    saved: row.saved === 1,
    watching: row.watching === 1
  }
}

export async function toggleThreadWatch({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await sql`
    UPDATE forum_threads
    SET watching = CASE WHEN watching = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}

export async function toggleThreadBookmark({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await sql`
    UPDATE forum_threads
    SET saved = CASE WHEN saved = 1 THEN 0 ELSE 1 END
    WHERE id = ${threadId}
  `
}
