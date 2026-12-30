import { rawId, surql } from '#database'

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
  illustrated?: boolean | number
}

interface BlogSeriesRow {
  id: string
  title: string
  sort_order?: number
}

interface BlogPostRow {
  id: string
  slug: string
  title: string
  category?: string
  author?: string
  author_id?: string
  date_label?: string
  read_min?: number
  read_time?: number
  series_id?: string | null
  series_part?: number | null
  tags?: string[]
  tags_json?: string
  saved?: boolean | number
  blocks?: Array<{ id: string; type: string; text?: string }>
  blocks_json?: string
}

function parseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) {
    return fallback
  }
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
    surql<BlogAuthorRow>`SELECT id, name, role, avatar, illustrated FROM user`,
    surql<BlogPostRow>`
      SELECT id, slug, title, category, author, author_id, date_label, read_min,
             read_time, series_id, series_part, tags, tags_json, saved, blocks, blocks_json
      FROM blog_post
      ORDER BY published_at DESC, created_at DESC
    `,
    surql<BlogSeriesRow>`SELECT id, title, sort_order FROM blog_series ORDER BY sort_order ASC`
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
    const id = rawId(row.id)
    authors[id] = {
      id,
      name: row.name,
      role: row.role,
      avatar: row.avatar,
      illustrated: Boolean(row.illustrated)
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
    const sid = rawId(row.series_id)
    const list = postIdsBySeries.get(sid) ?? []
    list.push(rawId(row.id))
    postIdsBySeries.set(sid, list)
  }

  const posts: AsidePost[] = postRes[0].map((row) => ({
    id: rawId(row.id),
    slug: row.slug,
    title: row.title,
    category: row.category ?? 'Engineering',
    authorId: rawId(row.author_id ?? row.author ?? ''),
    date: row.date_label ?? '',
    readMin: row.read_min ?? row.read_time ?? 1,
    tags: Array.isArray(row.tags)
      ? row.tags
      : parseJson<string[]>(row.tags_json, []),
    saved: Boolean(row.saved),
    blocks: Array.isArray(row.blocks)
      ? row.blocks
      : parseJson<Array<{ id: string; type: string; text?: string }>>(
          row.blocks_json,
          []
        )
  }))

  const series: AsideSeries[] = seriesRes[0].map((row) => {
    const id = rawId(row.id)
    return {
      id,
      title: row.title,
      postIds: postIdsBySeries.get(id) ?? []
    }
  })

  return { authors, posts, series }
}
