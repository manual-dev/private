import { describe, expect, test } from 'bun:test'
import {
  INITIAL_ESSAYS,
  INITIAL_HIGHLIGHTS,
  INITIAL_SERIES,
  countWords,
  estimateReadMin,
  filterEssays,
  formatHighlightsMarkdown,
  getSeriesStats,
  getTagCounts,
  serializeInitialData
} from './data.ts'

describe('Journal data helpers', () => {
  test('countWords and estimateReadMin calculate accurate reading metrics', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('Calm   editorial  craft')).toBe(3)
    expect(estimateReadMin('short note')).toBe(1)
    expect(estimateReadMin(Array(450).fill('word').join(' '))).toBe(3)
  })

  test('filterEssays handles category, saved, tag, query, length, and series filters', () => {
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', null).length).toBe(7)
    expect(filterEssays(INITIAL_ESSAYS, 'Saved', '', null).length).toBe(2)
    expect(filterEssays(INITIAL_ESSAYS, 'Engineering', '', null).length).toBe(2)
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', 'dark-mode').length).toBe(2)
    expect(filterEssays(INITIAL_ESSAYS, 'all', 'alpine', null).length).toBe(1)
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', null, 'short').length).toBe(2)
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', null, 'long').length).toBe(4)
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', null, 'audio').length).toBe(5)
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', null, 'any', 'surface-craft').length).toBe(3)
  })

  test('getSeriesStats computes total read time, audio count, and average progress', () => {
    const stats = getSeriesStats(INITIAL_SERIES[0], INITIAL_ESSAYS)
    expect(stats.count).toBe(3)
    expect(stats.totalMin).toBe(22)
    expect(stats.audioCount).toBe(2)
    expect(stats.avgProgress).toBe(53)
  })

  test('getTagCounts aggregates and sorts tags descending', () => {
    const counts = getTagCounts(INITIAL_ESSAYS)
    expect(counts[0]?.tag).toBe('reading')
    expect(counts[0]?.count).toBe(4)
  })

  test('formatHighlightsMarkdown generates clean structured Markdown', () => {
    const md = formatHighlightsMarkdown(INITIAL_HIGHLIGHTS.slice(0, 1), INITIAL_ESSAYS)
    expect(md).toContain('# Journal Highlights')
    expect(md).toContain('Designing dark reading surfaces')
    expect(md).toContain('> Good reading software disappears')
  })

  test('serializeInitialData preserves essays, authors, series, and highlights', () => {
    const parsed = JSON.parse(serializeInitialData())
    expect(parsed.essays.length).toBe(7)
    expect(Object.keys(parsed.authors).length).toBe(6)
    expect(parsed.series.length).toBe(3)
    expect(parsed.initialHighlights.length).toBe(3)
  })
})
