import { rawId, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

type BlogCategory = 'Engineering' | 'Design' | 'Product'

type BlogBlock =
  | { id: string; type: 'p'; text: string }
  | { id: string; type: 'h2'; text: string }
  | { id: string; type: 'quote'; text: string; cite?: string }
  | {
      id: string
      type: 'code'
      text: string
      filename?: string
      lang?: string
    }
  | { id: string; type: 'callout'; title: string; text: string }
  | { id: string; type: 'ul'; items: string[] }

const BLOG_CURRENT_USER_ID = 'nina'

function blogPostHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`
}

export async function getBlogSeries(): Promise<
  Array<{ id: string; title: string }>
> {
  const [rows, err] = await surql<{ id: string; title: string }>`
    SELECT id, title FROM blog_series ORDER BY sort_order ASC
  `
  if (err) {
    throw err
  }
  return rows.map((row) => ({ id: rawId(row.id), title: row.title }))
}

const VALID_CATEGORIES = new Set<BlogCategory>([
  'Engineering',
  'Design',
  'Product'
])

const DEFAULT_COVER_URL =
  'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84'
const DEFAULT_COVER_ALT = 'Warm sunlit studio interior'
const SLUG_NON_ALNUM = /[^a-z0-9]+/g
const SLUG_TRIM = /^-+|-+$/g
const WORD_SPLIT = /\s+/

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .replace(SLUG_NON_ALNUM, '-')
    .replace(SLUG_TRIM, '')
    .slice(0, 64)
  return base || 'post'
}

function safeImageUrl(raw: string): string {
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // Fall through to default cover.
  }
  return DEFAULT_COVER_URL
}

function parseBodyBlocks(body: string, prefix: string): BlogBlock[] {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  const blocks: BlogBlock[] = []
  let idx = 0
  let i = 0

  while (i < lines.length) {
    const line = lines[i] ?? ''
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || undefined
      const codeLines: string[] = []
      i += 1
      while (
        i < lines.length &&
        !(lines[i] ?? '').trim().startsWith('```')
      ) {
        codeLines.push(lines[i] ?? '')
        i += 1
      }
      i += 1
      idx += 1
      blocks.push({
        id: `${prefix}-c${idx}`,
        type: 'code',
        lang,
        filename: lang ? `snippet.${lang}` : 'snippet.txt',
        text: codeLines.join('\n')
      })
      continue
    }

    if (trimmed.startsWith('## ')) {
      idx += 1
      blocks.push({
        id: `${prefix}-h${idx}`,
        type: 'h2',
        text: trimmed.slice(3).trim()
      })
      i += 1
      continue
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = []
      while (
        i < lines.length &&
        (lines[i] ?? '').trim().startsWith('> ')
      ) {
        quoteLines.push((lines[i] ?? '').trim().slice(2).trim())
        i += 1
      }
      idx += 1
      blocks.push({
        id: `${prefix}-q${idx}`,
        type: 'quote',
        text: quoteLines.join(' ')
      })
      continue
    }

    if (trimmed.startsWith('- ')) {
      const items: string[] = []
      while (
        i < lines.length &&
        (lines[i] ?? '').trim().startsWith('- ')
      ) {
        items.push((lines[i] ?? '').trim().slice(2).trim())
        i += 1
      }
      idx += 1
      blocks.push({
        id: `${prefix}-u${idx}`,
        type: 'ul',
        items
      })
      continue
    }

    const paraLines: string[] = []
    while (i < lines.length) {
      const cur = (lines[i] ?? '').trim()
      if (
        !cur ||
        cur.startsWith('```') ||
        cur.startsWith('## ') ||
        cur.startsWith('> ') ||
        cur.startsWith('- ')
      ) {
        break
      }
      paraLines.push(cur)
      i += 1
    }
    idx += 1
    blocks.push({
      id: `${prefix}-p${idx}`,
      type: 'p',
      text: paraLines.join(' ')
    })
  }

  return blocks
}

export async function publishBlogPost({
  data
}: ActionContext): Promise<Response | void> {
  const title =
    typeof data.title === 'string' ? data.title.trim() : ''
  const excerpt =
    typeof data.excerpt === 'string' ? data.excerpt.trim() : ''
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  if (!title || !excerpt || !body) {
    return
  }

  const rawCategory =
    typeof data.category === 'string'
      ? data.category.trim()
      : 'Engineering'
  const category: BlogCategory = VALID_CATEGORIES.has(
    rawCategory as BlogCategory
  )
    ? (rawCategory as BlogCategory)
    : 'Engineering'

  const rawSeries =
    typeof data.seriesId === 'string' ? data.seriesId.trim() : ''
  let seriesId: string | null = null
  let seriesPart: number | null = null

  if (rawSeries) {
    const [seriesRows] = await surql<{ id: string }>`
      SELECT id FROM type::record('blog_series', ${rawSeries})
    `
    if (seriesRows?.length) {
      seriesId = rawSeries
      const [partRows] = await surql<{ series_part?: number }>`
        SELECT series_part FROM blog_post
        WHERE series_id = ${rawSeries}
        ORDER BY series_part DESC
        LIMIT 1
      `
      seriesPart = (partRows?.[0]?.series_part ?? 0) + 1
    }
  }

  const rawTags = typeof data.tags === 'string' ? data.tags : ''
  const tags = rawTags
    .split(',')
    .map((tag) => slugify(tag.trim()))
    .filter(Boolean)
    .slice(0, 6)

  const coverUrl =
    typeof data.coverUrl === 'string' && data.coverUrl.trim()
      ? safeImageUrl(data.coverUrl.trim())
      : DEFAULT_COVER_URL
  const coverAlt =
    typeof data.coverAlt === 'string' && data.coverAlt.trim()
      ? data.coverAlt.trim()
      : DEFAULT_COVER_ALT

  const stamp = Date.now().toString(36)
  const id = `b-${stamp}`
  const baseSlug = slugify(title)
  const [existing] = await surql<{ id: string }>`
    SELECT id FROM blog_post WHERE slug = ${baseSlug}
  `
  const slug = existing?.length
    ? `${baseSlug}-${stamp.slice(-4)}`
    : baseSlug
  const blocks = parseBodyBlocks(body, id)
  const wordCount = body.split(WORD_SPLIT).filter(Boolean).length
  const readMin = Math.max(1, Math.round(wordCount / 200))
  const publishedAt = Math.floor(Date.now() / 1000)
  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  const [, err] = await surql`
    CREATE type::record('blog_post', ${id}) CONTENT {
      slug: ${slug},
      title: ${title},
      excerpt: ${excerpt},
      body: ${body},
      category: ${category},
      author_id: ${BLOG_CURRENT_USER_ID},
      author: type::record('user', ${BLOG_CURRENT_USER_ID}),
      status: 'published',
      date_label: ${dateLabel},
      published_at: ${publishedAt},
      created_at: ${publishedAt},
      read_min: ${readMin},
      read_time: ${readMin},
      series_id: ${seriesId},
      series_part: ${seriesPart},
      featured: false,
      image: ${coverUrl},
      image_caption: NONE,
      alt: ${coverAlt},
      tags: ${tags},
      tags_json: ${JSON.stringify(tags)},
      saved: false,
      likes: 0,
      blocks: ${blocks},
      blocks_json: ${JSON.stringify(blocks)}
    }
  `
  if (err) {
    throw err
  }

  return new Response(null, {
    status: 303,
    headers: { Location: blogPostHref(slug) }
  })
}
