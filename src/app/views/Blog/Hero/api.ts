import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface HeroAuthor {
  id: string
  name: string
  avatar: string
  illustrated?: boolean
}

interface BlogAuthorRow {
  id: RecordId
  name: string
  avatar: string
  illustrated?: boolean
}

export async function getBlogAuthors(): Promise<
  Record<string, HeroAuthor>
> {
  const db = await getSession()
  const [rows] = await db
    .query<[BlogAuthorRow[]]>(surql`
      SELECT id, name, avatar, illustrated FROM user
    `)
    .collect()
  const out: Record<string, HeroAuthor> = {}
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    out[id] = {
      id,
      name: row.name ?? '',
      avatar: row.avatar ?? '',
      illustrated: Boolean(row.illustrated)
    }
  }
  return out
}

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const postId = idStr(typeof data.postId === 'string' ? data.postId : '')
  if (!postId) return

  const db = await getSession()
  const meRec = new RecordId('user', user.id)
  const postRec = new RecordId('blog_post', postId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${postRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${postRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${meRec}->bookmarked->${postRec}`)
      .collect()
  }
}
