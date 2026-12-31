import { getOrm, getUserEdgeTargetIds, idStr, type UserSummary } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatShortDate } from '../../../lib/format.ts'

export type AsideAuthor = Pick<
  UserSummary,
  'id' | 'name' | 'role' | 'avatar' | 'illustrated'
>

export interface AsideSeries {
  id: string
  title: string
  postIds: string[]
}

export interface AsidePost {
  id: string
  slug: string
  title: string
  category: string
  authorId: string
  date: string
  readMin: number
  tags: string[]
  saved: boolean
  blocks: Array<{ id: string; type: string; text?: string }>
}

export async function getAsideData(): Promise<{
  authors: Record<string, AsideAuthor>
  posts: AsidePost[]
  series: AsideSeries[]
}> {
  const user = await getCurrentUser()
  const db = await getOrm()

  const [authorRows, postRows, seriesRows] = await db.batch(
    db.select('user').return((u) => ({
      id: u.id,
      name: u.name,
      role: u.role,
      avatar: u.avatar,
      illustrated: u.illustrated
    })),
    db
      .select('blog_post')
      .orderBy('published_at', 'DESC')
      .orderBy('created_at', 'DESC')
      .return((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        category: p.category,
        author: p.author,
        published_at: p.published_at,
        created_at: p.created_at,
        read_min: p.read_min,
        series: p.series,
        series_part: p.series_part,
        tags: p.tags,
        blocks: p.blocks
      })),
    db
      .select('blog_series')
      .orderBy('sort_order', 'ASC')
      .return((s) => ({ id: s.id, title: s.title }))
  )

  const savedSet = user
    ? await getUserEdgeTargetIds('bookmarked', user.id, 'blog_post')
    : new Set<string>()

  const authors: Record<string, AsideAuthor> = {}
  for (const row of authorRows) {
    const id = idStr(row.id)
    authors[id] = { ...row, id }
  }

  const postIdsBySeries = new Map<string, string[]>()
  for (const row of [...postRows]
    .filter((r) => r.series)
    .sort((a, b) => (a.series_part ?? 0) - (b.series_part ?? 0))) {
    const sid = idStr(row.series)
    const list = postIdsBySeries.get(sid) ?? []
    list.push(idStr(row.id))
    postIdsBySeries.set(sid, list)
  }

  const posts: AsidePost[] = postRows.map((row) => {
    const id = idStr(row.id)
    return {
      id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      authorId: idStr(row.author),
      date: formatShortDate(row.published_at ?? row.created_at),
      readMin: row.read_min,
      tags: row.tags,
      saved: savedSet.has(id),
      blocks: row.blocks as AsidePost['blocks']
    }
  })

  const series: AsideSeries[] = seriesRows.map((row) => {
    const id = idStr(row.id)
    return { id, title: row.title, postIds: postIdsBySeries.get(id) ?? [] }
  })

  return { authors, posts, series }
}
