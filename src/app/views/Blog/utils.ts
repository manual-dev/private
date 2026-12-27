import { AUTHORS, CURRENT_USER_ID } from './authors.ts'
import { INITIAL_POSTS } from './posts.ts'
import { INITIAL_SERIES } from './series.ts'
import type { BlogFilter, BlogInitialPayload, BlogPost, BlogSeries, BlogSort } from './types.ts'

const WORD_SPLIT_RE = /\s+/
const SLUG_NON_ALNUM_RE = /[^a-z0-9]+/g
const SLUG_TRIM_RE = /^-+|-+$/g

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(WORD_SPLIT_RE).filter(Boolean).length
}

export function estimateReadMin(text: string): number {
  const words = countWords(text)
  return Math.max(1, Math.ceil(words / 220))
}

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(SLUG_NON_ALNUM_RE, '-')
    .replace(SLUG_TRIM_RE, '')
  return cleaned || 'untitled-post'
}

export function getTagCounts(
  posts: BlogPost[]
): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1)
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function getSeriesStats(
  series: BlogSeries,
  posts: BlogPost[]
): { count: number; totalMin: number } {
  const members = series.postIds
    .map((id) => posts.find((p) => p.id === id))
    .filter((p): p is BlogPost => Boolean(p))
  const totalMin = members.reduce((sum, p) => sum + p.readMin, 0)
  return { count: members.length, totalMin }
}

export function filterPosts(
  posts: BlogPost[],
  filter: BlogFilter,
  query: string,
  tag: string | null = null,
  seriesId: string | null = null,
  authorId: string | null = null
): BlogPost[] {
  const q = query.trim().toLowerCase()
  return posts.filter((post) => {
    if (filter === 'Saved' && !post.saved) return false
    if (
      filter !== 'all' &&
      filter !== 'Saved' &&
      post.category !== filter
    ) {
      return false
    }
    if (tag && !post.tags.includes(tag)) return false
    if (seriesId && post.seriesId !== seriesId) return false
    if (authorId && post.authorId !== authorId) return false
    if (q) {
      const hay =
        `${post.title} ${post.excerpt} ${post.category} ${post.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function sortPosts(
  posts: BlogPost[],
  sort: BlogSort
): BlogPost[] {
  const copy = posts.slice()
  if (sort === 'popular') {
    return copy.sort(
      (a, b) => b.likes - a.likes || b.publishedAt - a.publishedAt
    )
  }
  if (sort === 'discussed') {
    return copy.sort(
      (a, b) =>
        b.comments.length - a.comments.length ||
        b.publishedAt - a.publishedAt
    )
  }
  return copy.sort((a, b) => b.publishedAt - a.publishedAt)
}

export function getRelatedPosts(
  post: BlogPost,
  posts: BlogPost[],
  limit = 3
): BlogPost[] {
  const tagSet = new Set(post.tags)
  return posts
    .filter((candidate) => candidate.id !== post.id)
    .map((candidate) => {
      let score = 0
      if (post.seriesId && candidate.seriesId === post.seriesId) {
        score += 4
      }
      if (candidate.category === post.category) {
        score += 2
      }
      for (const tag of candidate.tags) {
        if (tagSet.has(tag)) score += 2
      }
      return { candidate, score }
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.candidate.publishedAt - a.candidate.publishedAt
    )
    .slice(0, limit)
    .map((entry) => entry.candidate)
}

export function getAdjacentPosts(
  postId: string,
  posts: BlogPost[]
): { prev: BlogPost | null; next: BlogPost | null } {
  const ordered = sortPosts(posts, 'latest')
  const index = ordered.findIndex((p) => p.id === postId)
  if (index === -1) return { prev: null, next: null }
  return {
    prev: index > 0 ? ordered[index - 1] : null,
    next: index < ordered.length - 1 ? ordered[index + 1] : null
  }
}

export function serializeInitialData(): string {
  const payload: BlogInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    authors: AUTHORS,
    series: INITIAL_SERIES,
    posts: INITIAL_POSTS
  }
  return JSON.stringify(payload)
}
