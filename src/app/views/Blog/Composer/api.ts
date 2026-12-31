import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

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

function blogPostHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`
}

export async function getBlogSeries(): Promise<
  Array<{ id: string; title: string }>
> {
  const db = await getOrm()
  const rows = await db
    .select('blog_series')
    .orderBy('sort_order', 'ASC')
    .return((s) => ({ id: s.id, title: s.title }))
  return rows.map((row) => ({ id: idStr(row.id), title: row.title }))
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
  const user = await getCurrentUser()
  if (!user) return

  const title =
    typeof data.title === 'string' ? data.title.trim() : ''
  const excerpt =
    typeof data.excerpt === 'string' ? data.excerpt.trim() : ''
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  if (!title || !excerpt || !body) return

  const rawCategory =
    typeof data.category === 'string'
      ? data.category.trim()
      : 'Engineering'
  const category: BlogCategory = VALID_CATEGORIES.has(
    rawCategory as BlogCategory
  )
    ? (rawCategory as BlogCategory)
    : 'Engineering'

  const db = await getOrm()
  const rawSeries = idStr(
    typeof data.seriesId === 'string' ? data.seriesId.trim() : ''
  )
  let seriesRec: RecordId<'blog_series'> | undefined
  let seriesPart: number | undefined

  if (rawSeries) {
    const candidate = new RecordId('blog_series', rawSeries)
    const [seriesRows, partRows] = await db.batch(
      db.select(candidate).limit(1).return((s) => ({ id: s.id })),
      db
        .select('blog_post')
        .where((p) => p.series.eq(candidate))
        .orderBy('series_part', 'DESC')
        .limit(1)
        .return((p) => ({ series_part: p.series_part }))
    )
    if (seriesRows.length > 0) {
      seriesRec = candidate
      seriesPart = (partRows[0]?.series_part ?? 0) + 1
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
  const existing = await db
    .select('blog_post')
    .where((p) => p.slug.eq(baseSlug))
    .limit(1)
    .return((p) => ({ id: p.id }))
  const slug = existing.length > 0
    ? `${baseSlug}-${stamp.slice(-4)}`
    : baseSlug
  const blocks = parseBodyBlocks(body, id)
  const wordCount = body.split(WORD_SPLIT).filter(Boolean).length
  const readMin = Math.max(1, Math.round(wordCount / 200))
  const now = new Date()

  await db.create('blog_post', id).content({
    slug,
    author: new RecordId('user', user.id),
    title,
    excerpt,
    body,
    category,
    status: 'published',
    featured: false,
    read_min: readMin,
    series: seriesRec,
    series_part: seriesPart,
    image: coverUrl,
    image_caption: undefined,
    alt: coverAlt,
    tags,
    blocks,
    likes: 0,
    comment_count: 0,
    published_at: now,
    created_at: now
  })

  return new Response(null, {
    status: 303,
    headers: { Location: blogPostHref(slug) }
  })
}
