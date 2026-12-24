import { describe, expect, test } from 'bun:test'

import {
  INITIAL_POSTS,
  INITIAL_SERIES,
  countWords,
  estimateReadMin,
  filterPosts,
  getAdjacentPosts,
  getRelatedPosts,
  getSeriesStats,
  getTagCounts,
  serializeInitialData,
  slugify,
  sortPosts
} from './data.ts'

describe('Blog data helpers', () => {
  test('countWords, estimateReadMin, and slugify work cleanly', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('Clean   editorial  writing')).toBe(3)
    expect(estimateReadMin('short post')).toBe(1)
    expect(estimateReadMin(Array(450).fill('word').join(' '))).toBe(3)
    expect(slugify('Hello, World! 2026')).toBe('hello-world-2026')
    expect(slugify('   ')).toBe('untitled-post')
  })

  test('filterPosts filters by category, saved, tag, series, author, and search query', () => {
    expect(filterPosts(INITIAL_POSTS, 'all', '').length).toBe(7)
    expect(filterPosts(INITIAL_POSTS, 'Saved', '').length).toBe(2)
    expect(filterPosts(INITIAL_POSTS, 'Engineering', '').length).toBe(
      3
    )
    expect(filterPosts(INITIAL_POSTS, 'Product', '').length).toBe(1)
    expect(
      filterPosts(INITIAL_POSTS, 'all', '', 'themes').length
    ).toBe(3)
    expect(
      filterPosts(INITIAL_POSTS, 'all', '', null, 'surface-craft')
        .length
    ).toBe(3)
    expect(
      filterPosts(INITIAL_POSTS, 'all', '', null, null, 'daniel')
        .length
    ).toBe(2)
    expect(filterPosts(INITIAL_POSTS, 'all', 'alpine').length).toBe(1)
  })

  test('sortPosts supports latest, popular, and discussed ordering', () => {
    const latest = sortPosts(INITIAL_POSTS, 'latest')
    expect(latest[0]?.id).toBe('b-1')

    const popular = sortPosts(INITIAL_POSTS, 'popular')
    expect(popular[0]?.id).toBe('b-1')
    expect(popular[1]?.id).toBe('b-7')

    const discussed = sortPosts(INITIAL_POSTS, 'discussed')
    expect(discussed[0]?.id).toBe('b-1')
    expect(discussed[0]?.comments.length).toBe(2)
  })

  test('getSeriesStats returns post count and total read time', () => {
    const stats = getSeriesStats(INITIAL_SERIES[0], INITIAL_POSTS)
    expect(stats.count).toBe(3)
    expect(stats.totalMin).toBe(15)
  })

  test('getTagCounts aggregates and sorts tags descending', () => {
    const counts = getTagCounts(INITIAL_POSTS)
    expect(counts[0]?.tag).toBe('css')
    expect(counts[0]?.count).toBe(3)
    expect(counts[1]?.tag).toBe('themes')
    expect(counts[1]?.count).toBe(3)
  })

  test('getRelatedPosts prioritizes shared series, category, and tags', () => {
    const related = getRelatedPosts(INITIAL_POSTS[0], INITIAL_POSTS)
    expect(related.length).toBe(3)
    expect(related.some((p) => p.id === 'b-1')).toBe(false)
    expect(related[0]?.seriesId).toBe('surface-craft')
  })

  test('getAdjacentPosts returns previous and next posts in latest order', () => {
    const first = getAdjacentPosts('b-1', INITIAL_POSTS)
    expect(first.prev).toBeNull()
    expect(first.next?.id).toBe('b-2')

    const middle = getAdjacentPosts('b-2', INITIAL_POSTS)
    expect(middle.prev?.id).toBe('b-1')
    expect(middle.next?.id).toBe('b-3')

    const missing = getAdjacentPosts('missing', INITIAL_POSTS)
    expect(missing.prev).toBeNull()
    expect(missing.next).toBeNull()
  })

  test('serializeInitialData outputs valid blog payload without journal fields', () => {
    const parsed = JSON.parse(serializeInitialData())
    expect(parsed.posts.length).toBe(7)
    expect(Object.keys(parsed.authors).length).toBe(6)
    expect(parsed.series.length).toBe(3)
    expect(parsed.initialHighlights).toBeUndefined()
    expect(parsed.posts[0].progress).toBeUndefined()
  })
})
