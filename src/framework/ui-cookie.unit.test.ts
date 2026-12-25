import { parseUiCookieHeader } from './ui-cookie.ts'

import { expect, test } from 'bun:test'

test('parses valid JSON ui cookie and falls back to empty object', () => {
  expect(parseUiCookieHeader('')).toEqual({})
  expect(
    parseUiCookieHeader(
      `theme=dark; ui=${encodeURIComponent(JSON.stringify({ menuOpen: true, scroll: 42 }))}`
    )
  ).toEqual({ menuOpen: true, scroll: 42 })
  expect(parseUiCookieHeader('ui=[1,2,3]')).toEqual({})
  expect(parseUiCookieHeader('ui="hello"')).toEqual({})
  expect(parseUiCookieHeader('ui=broken%')).toEqual({})
})
