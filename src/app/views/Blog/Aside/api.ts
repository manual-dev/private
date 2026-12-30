import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatShortDate } from '../../../lib/format.ts'

export interface AsideAuthor {
  id: string
  name: string
  role: string
  avatar: string
  illustrated?: boolean
}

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

interface BlogAuthorRow {
  id: RecordId
  name: string
  role: string
  avatar: string
  illustrated?: boolean
}

interface BlogSeriesRow {
  id: RecordId
  title: string
  sort_order?: number
}

interface BlogPostRow {
  id: RecordId
  slug: string
  title: string
  category?: string
  author?: RecordId
  published_at?: string | Date
  created_at?: string | Date
  read_min?: number
  series?: RecordId | null
  series_part?: number | null
  tags?: string[]
  blocks?: Array<{ id: string; type: string; text?: string }>
}

interface BookmarkRow {
  out: RecordId
}

export async function getAsideData(): Promise<{
  authors: Record<string, AsideAuthor>
  posts: AsidePost[]
  series: AsideSeries[]
}> {
  const user = await getCurrentUser()
  const db = await getSession()

  const [authorRows, postRows, seriesRows, bookmarkRows] = await db
    .query<
      [BlogAuthorRow[], BlogPostRow[], BlogSeriesRow[], BookmarkRow[]]
    >(surql`
      SELECT id, name, role, avatar, illustrated FROM user;
      SELECT id, slug, title, category, author, published_at, created_at,
             read_min, series, series_part, tags, blocks
      FROM blog_post
      ORDER BY published_at DESC, created_at DESC;
      SELECT id, title, sort_order FROM blog_series ORDER BY sort_order ASC;
      ${
        user
          ? surql`SELECT out FROM bookmarked WHERE in = $auth.id;`
          : surql`RETURN [];`
      }
    `)
    .collect()

  const savedSet = new Set(
    (bookmarkRows ?? []).map((row) => idStr(row.out))
  )

  const authors: Record<string, AsideAuthor> = {}
  for (const row of authorRows ?? []) {
    const id = idStr(row.id)
    authors[id] = {
      id,
      name: row.name ?? '',
      role: row.role ?? '',
      avatar: row.avatar ?? '',
      illustrated: Boolean(row.illustrated)
    }
  }

  const postIdsBySeries = new Map<string, string[]>()
  const seriesOrder = [...(postRows ?? [])]
    .filter((row) => row.series)
    .sort((a, b) => Number(a.series_part ?? 0) - Number(b.series_part ?? 0))
  for (const row of seriesOrder) {
    if (!row.series) continue
    const sid = idStr(row.series)
    const list = postIdsBySeries.get(sid) ?? []
    list.push(idStr(row.id))
    postIdsBySeries.set(sid, list)
  }

  const posts: AsidePost[] = (postRows ?? []).map((row) => {
    const id = idStr(row.id)
    return {
      id,
      slug: row.slug,
      title: row.title,
      category: row.category ?? 'Engineering',
      authorId: idStr(row.author),
      date: formatShortDate(row.published_at ?? row.created_at),
      readMin: Number(row.read_min ?? 1),
      tags: Array.isArray(row.tags) ? row.tags : [],
      saved: savedSet.has(id),
      blocks: Array.isArray(row.blocks) ? row.blocks : []
    }
  })

  const series: AsideSeries[] = (seriesRows ?? []).map((row) => {
    const id = idStr(row.id)
    return {
      id,
      title: row.title,
      postIds: postIdsBySeries.get(id) ?? []
    }
  })

  return { authors, posts, series }
}
