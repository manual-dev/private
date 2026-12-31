import { RecordId, getSession, idStr, surql, toggleEdge } from '#database'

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
  const tRec = new RecordId('forum_thread', idStr(id))
  const db = await getSession()

  const [rows] = await db
    .query<[ForumReadingBarMeta[]]>(surql`
      SELECT
        record::id(id) AS id,
        num,
        title,
        board.slug ?? record::id(board) AS channel,
        board.name ?? board.slug ?? 'general' AS channelLabel,
        solved,
        (count(SELECT id FROM bookmarked WHERE in = $auth.id AND out = $parent.id) > 0) AS saved,
        (count(SELECT id FROM subscribes WHERE in = $auth.id AND out = $parent.id) > 0) AS watching
      FROM ${tRec}
      LIMIT 1
    `)
    .collect()

  const row = rows?.[0]
  if (!row) return null
  return {
    ...row,
    num: row.num || `#${row.id}`,
    solved: Boolean(row.solved),
    saved: Boolean(row.saved),
    watching: Boolean(row.watching)
  }
}

export async function toggleThreadWatch({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!threadId) return
  await toggleEdge('subscribes', new RecordId('forum_thread', threadId))
}

export async function toggleThreadBookmark({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!threadId) return
  await toggleEdge('bookmarked', new RecordId('forum_thread', threadId))
}
