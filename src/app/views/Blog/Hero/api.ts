import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface HeroAuthor {
  id: string
  name: string
  avatar: string
  illustrated?: boolean
}

interface BlogAuthorRow {
  id: string
  name: string
  avatar: string
  illustrated: number
}

export async function getBlogAuthors(): Promise<Record<string, HeroAuthor>> {
  const [rows, err] = await sql<BlogAuthorRow>`
    SELECT id, name, avatar, illustrated FROM blog_authors
  `
  if (err) {
    throw err
  }
  const out: Record<string, HeroAuthor> = {}
  for (const row of rows) {
    out[row.id] = {
      id: row.id,
      name: row.name,
      avatar: row.avatar,
      illustrated: row.illustrated === 1
    }
  }
  return out
}

export async function toggleBlogSave({ data }: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await sql`
    UPDATE blog_posts
    SET saved = CASE WHEN saved = 1 THEN 0 ELSE 1 END
    WHERE id = ${postId}
  `
}
