import { describe, expect, test } from 'bun:test'

import { countWords, estimateReadMin, slugify } from './utils.ts'

describe('Blog utility helpers', () => {
  test('countWords, estimateReadMin, and slugify work cleanly', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('Clean   editorial  writing')).toBe(3)
    expect(estimateReadMin('short post')).toBe(1)
    expect(estimateReadMin(Array(450).fill('word').join(' '))).toBe(3)
    expect(slugify('Hello, World! 2026')).toBe('hello-world-2026')
    expect(slugify('   ')).toBe('untitled-post')
  })
})
