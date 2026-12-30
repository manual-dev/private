import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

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
  const user = await getCurrentUser()
  const tRec = new RecordId('forum_thread', idStr(id))
  const db = await getSession()

  const [rows, savedRows, watchRows] = await db
    .query<
      [
        Array<{
          id: RecordId
          num?: string
          title: string
          board?: RecordId
          channel_label?: string
          solved?: boolean
        }>,
        Array<{ id: RecordId }>,
        Array<{ id: RecordId }>
      ]
    >(surql`
      SELECT id, num, title, board, board.name AS channel_label, solved
      FROM ${tRec}
      LIMIT 1;

      ${
        user
          ? surql`SELECT id FROM bookmarked WHERE in = $auth.id AND out = ${tRec} LIMIT 1;`
          : surql`SELECT [] AS id FROM [];`
      }

      ${
        user
          ? surql`SELECT id FROM subscribes WHERE in = $auth.id AND out = ${tRec} LIMIT 1;`
          : surql`SELECT [] AS id FROM [];`
      }
    `)
    .collect()

  const row = rows?.[0]
  if (!row) return null

  const channel = row.board ? idStr(row.board) : 'general'
  return {
    id: idStr(row.id),
    num: row.num ?? `#${idStr(row.id)}`,
    title: row.title,
    channel,
    channelLabel: row.channel_label ?? channel,
    solved: Boolean(row.solved),
    saved: Boolean(user && savedRows?.[0]),
    watching: Boolean(user && watchRows?.[0])
  }
}

export async function toggleThreadWatch({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!threadId) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const threadRec = new RecordId('forum_thread', threadId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM subscribes WHERE in = ${userRec} AND out = ${threadRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE subscribes WHERE in = ${userRec} AND out = ${threadRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${userRec}->subscribes->${threadRec}`)
      .collect()
  }
}

export async function toggleThreadBookmark({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const threadId =
    typeof data.threadId === 'string' ? idStr(data.threadId) : ''
  if (!threadId) return

  const db = await getSession()
  const userRec = new RecordId('user', user.id)
  const threadRec = new RecordId('forum_thread', threadId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${userRec} AND out = ${threadRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${userRec} AND out = ${threadRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${userRec}->bookmarked->${threadRec}`)
      .collect()
  }
}
