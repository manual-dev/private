import { sql } from '#database'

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
  id: string
  name: string
  role: string
  avatar: string
  illustrated: number
}

interface BlogSeriesRow {
  id: string
  title: string
  sort_order: number
}

interface BlogPostRow {
  id: string
  slug: string
  title: string
  category: string
  author_id: string
  date_label: string
  read_min: number
  series_id: string | null
  series_part: number | null
  tags_json: string
  saved: number
  blocks_json: string
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export async function getAsideData(): Promise<{
  authors: Record<string, AsideAuthor>
  posts: AsidePost[]
  series: AsideSeries[]
}> {
  const [authorRes, postRes, seriesRes] = await Promise.all([
    sql<BlogAuthorRow>`SELECT id, name, role, avatar, illustrated FROM blog_authors`,
    sql<BlogPostRow>`
      SELECT id, slug, title, category, author_id, date_label, read_min,
             series_id, series_part, tags_json, saved, blocks_json
      FROM blog_posts
      ORDER BY published_at DESC
    `,
    sql<BlogSeriesRow>`SELECT id, title, sort_order FROM blog_series ORDER BY sort_order ASC`
  ])

  if (authorRes[1]) {
    throw authorRes[1]
  }
  if (postRes[1]) {
    throw postRes[1]
  }
  if (seriesRes[1]) {
    throw seriesRes[1]
  }

  const authors: Record<string, AsideAuthor> = {}
  for (const row of authorRes[0]) {
    authors[row.id] = {
      id: row.id,
      name: row.name,
      role: row.role,
      avatar: row.avatar,
      illustrated: row.illustrated === 1
    }
  }

  const postIdsBySeries = new Map<string, string[]>()
  const seriesOrder = [...postRes[0]]
    .filter((row) => row.series_id)
    .sort((a, b) => (a.series_part ?? 0) - (b.series_part ?? 0))
  for (const row of seriesOrder) {
    if (!row.series_id) {
      continue
    }
    const list = postIdsBySeries.get(row.series_id) ?? []
    list.push(row.id)
    postIdsBySeries.set(row.series_id, list)
  }

  const posts: AsidePost[] = postRes[0].map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    authorId: row.author_id,
    date: row.date_label,
    readMin: row.read_min,
    tags: parseJson<string[]>(row.tags_json, []),
    saved: row.saved === 1,
    blocks: parseJson<Array<{ id: string; type: string; text?: string }>>(
      row.blocks_json,
      []
    )
  }))

  const series: AsideSeries[] = seriesRes[0].map((row) => ({
    id: row.id,
    title: row.title,
    postIds: postIdsBySeries.get(row.id) ?? []
  }))

  return { authors, posts, series }
}
