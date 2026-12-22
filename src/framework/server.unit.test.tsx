import { getRoute } from './router.ts'

import { expect, test } from 'bun:test'

test('returns the home view route', () => {
  const route = getRoute('/')

  expect(route?.handler.name).toBe('viewHandler')
  expect(typeof route?.View).toBe('function')
  expect(typeof getRoute('/api?fn=live/refresh')?.action).toBe(
    'function'
  )
})

test('uses the not found view for an unmatched path', () => {
  const route = getRoute('/missing')

  expect(route?.handler.name).toBe('viewHandler')
  expect(typeof route?.View).toBe('function')
  expect(route?.View).not.toBe(getRoute('/')?.View)
})

test('imports any /public/ path as its URL string', async () => {
  const favicon = await import('/public/favicon.svg')
  const arbitrary = await import('/public/files/report.customext')

  expect(favicon.default).toBe('/public/favicon.svg')
  expect(arbitrary.default).toBe('/public/files/report.customext')
})
