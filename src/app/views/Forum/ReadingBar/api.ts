import { rawId, surql, surqlOne } from '#database'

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
  const [row, err] = await surqlOne<{
    id: string
    num?: string
    title: string
    board?: string
    channel_label?: string
    solved?: boolean
    saved?: boolean
    watching?: boolean
  }>`
    SELECT id, num, title, board, board.name AS channel_label,
           solved, saved, watching
    FROM type::record('forum_thread', ${rawId(id)})
    LIMIT 1
  `

  if (err) {
    throw err
  }

  if (!row) {
    return null
  }

  const channel = row.board ? rawId(row.board) : 'general'
  return {
    id: rawId(row.id),
    num: row.num ?? `#${rawId(row.id)}`,
    title: row.title,
    channel,
    channelLabel: row.channel_label ?? channel,
    solved: Boolean(row.solved),
    saved: Boolean(row.saved),
    watching: Boolean(row.watching)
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

  await surql`
    UPDATE type::record('forum_thread', ${rawId(threadId)})
    SET watching = !watching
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

  await surql`
    UPDATE type::record('forum_thread', ${rawId(threadId)})
    SET saved = !saved
  `
}
