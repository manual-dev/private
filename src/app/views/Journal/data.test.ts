import { describe, expect, test } from 'bun:test'
import {
  INITIAL_ESSAYS,
  countWords,
  estimateReadMin,
  filterEssays,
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

  test('filterEssays handles category, saved, tag, and query combinations', () => {
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', null).length).toBe(5)
    expect(filterEssays(INITIAL_ESSAYS, 'Saved', '', null).length).toBe(2)
    expect(filterEssays(INITIAL_ESSAYS, 'Engineering', '', null).length).toBe(2)
    expect(filterEssays(INITIAL_ESSAYS, 'all', '', 'dark-mode').length).toBe(2)
    expect(filterEssays(INITIAL_ESSAYS, 'all', 'alpine', null).length).toBe(1)
  })

  test('getTagCounts aggregates and sorts tags descending', () => {
    const counts = getTagCounts(INITIAL_ESSAYS)
    expect(counts[0]?.tag).toBe('color')
    expect(counts[0]?.count).toBe(3)
  })

  test('serializeInitialData preserves essays, authors, and highlights', () => {
    const parsed = JSON.parse(serializeInitialData())
    expect(parsed.essays.length).toBe(5)
    expect(Object.keys(parsed.authors).length).toBe(6)
    expect(parsed.initialHighlights.length).toBe(2)
  })
})
