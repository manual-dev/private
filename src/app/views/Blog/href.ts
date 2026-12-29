import { getContext } from '#context'

import type { BlogFilter, BlogLayout, BlogSort } from './types.ts'

export interface BlogQueryState {
  filter: BlogFilter
  tag: string | null
  series: string | null
  author: string | null
  sort: BlogSort
  q: string
  layout: BlogLayout
}

const VALID_FILTERS = new Set<string>([
  'all',
  'Engineering',
  'Design',
  'Product',
  'Saved'
])
const VALID_SORTS = new Set<string>(['latest', 'popular', 'discussed'])
const VALID_LAYOUTS = new Set<string>(['list', 'grid'])

export function parseBlogQuery(): BlogQueryState {
  const sp = new URL(getContext().request.url).searchParams
  const rawFilter = sp.get('filter') ?? 'all'
  const rawSort = sp.get('sort') ?? 'latest'
  const rawLayout = sp.get('layout') ?? 'list'
  const rawAuthor = sp.get('author')
  const rawSeries = sp.get('series')
  const rawTag = sp.get('tag')

  return {
    filter: VALID_FILTERS.has(rawFilter)
      ? (rawFilter as BlogFilter)
      : 'all',
    tag: rawTag ? rawTag : null,
    series: rawSeries ? rawSeries : null,
    author: rawAuthor ? rawAuthor : null,
    sort: VALID_SORTS.has(rawSort) ? (rawSort as BlogSort) : 'latest',
    q: sp.get('q') ?? '',
    layout: VALID_LAYOUTS.has(rawLayout)
      ? (rawLayout as BlogLayout)
      : 'list'
  }
}

export function buildBlogHref(
  query: BlogQueryState,
  overrides: Partial<BlogQueryState> = {}
): string {
  const next: BlogQueryState = { ...query, ...overrides }
  const params = new URLSearchParams()

  if (next.filter !== 'all') {
    params.set('filter', next.filter)
  }
  if (next.tag) {
    params.set('tag', next.tag)
  }
  if (next.series) {
    params.set('series', next.series)
  }
  if (next.author) {
    params.set('author', next.author)
  }
  if (next.sort !== 'latest') {
    params.set('sort', next.sort)
  }
  if (next.q.trim()) {
    params.set('q', next.q.trim())
  }
  if (next.layout !== 'list') {
    params.set('layout', next.layout)
  }

  const qs = params.toString()
  return qs ? `/blog?${qs}` : '/blog'
}

export function blogPostHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`
}

export function describeBlogFilters(query: BlogQueryState): string[] {
  const chips: string[] = []
  if (query.filter !== 'all') {
    chips.push(query.filter)
  }
  if (query.series) {
    chips.push(query.series)
  }
  if (query.tag) {
    chips.push(`#${query.tag}`)
  }
  if (query.author) {
    chips.push(query.author)
  }
  if (query.q.trim()) {
    chips.push(`“${query.q.trim()}”`)
  }
  return chips
}
