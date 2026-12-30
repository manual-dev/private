import { rawId, surql } from '#database'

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
  illustrated?: boolean | number
}

export async function getBlogAuthors(): Promise<
  Record<string, HeroAuthor>
> {
  const [rows, err] = await surql<BlogAuthorRow>`
    SELECT id, name, avatar, illustrated FROM user
  `
  if (err) {
    throw err
  }
  const out: Record<string, HeroAuthor> = {}
  for (const row of rows) {
    const id = rawId(row.id)
    out[id] = {
      id,
      name: row.name,
      avatar: row.avatar,
      illustrated: Boolean(row.illustrated)
    }
  }
  return out
}

export async function toggleBlogSave({
  data
}: ActionContext): Promise<void> {
  const postId = typeof data.postId === 'string' ? data.postId : ''
  if (!postId) {
    return
  }
  await surql`
    UPDATE type::record('blog_post', ${postId})
    SET saved = !(saved ?? false)
  `
}
