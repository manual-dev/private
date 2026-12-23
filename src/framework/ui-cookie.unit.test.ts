import {
  MAX_UI_COOKIE_BYTES,
  createUiCookieStore,
  isSafeUiKey,
  parseUiCookieHeader
} from './ui-cookie.ts'

import { expect, test } from 'bun:test'

function createMemoryStorage(initial = '', secure = false) {
  let cookieHeader = initial
  const writes: string[] = []

  return {
    writes,
    getHeader: () => cookieHeader,
    storage: {
      readCookieHeader: () => cookieHeader,
      writeCookie: (assignment: string) => {
        writes.push(assignment)

        const [pair] = assignment.split(';')
        const eq = pair.indexOf('=')
        const key = pair.slice(0, eq)
        const value = pair.slice(eq + 1)
        const map = new Map<string, string>()

        if (cookieHeader) {
          for (const part of cookieHeader.split(';')) {
            const trimmed = part.trim()
            const idx = trimmed.indexOf('=')

            if (idx > 0) {
              map.set(trimmed.slice(0, idx), trimmed.slice(idx + 1))
            }
          }
        }

        if (assignment.includes('Max-Age=0')) {
          map.delete(key)
        } else {
          map.set(key, value)
        }

        cookieHeader = [...map.entries()]
          .map(([k, v]) => `${k}=${v}`)
          .join('; ')
      },
      isSecure: () => secure
    }
  }
}

test('parses valid plain JSON cookies and rejects invalid shapes or unsafe keys', () => {
  expect(parseUiCookieHeader('')).toEqual({})
  expect(
    parseUiCookieHeader(
      'other=1; ui=%7B%22themePickerOpen%22%3Atrue%2C%22themePickerScroll%22%3A320%7D'
    )
  ).toEqual({
    themePickerOpen: true,
    themePickerScroll: 320
  })
  expect(
    parseUiCookieHeader(
      'ui={"ok":true,"__proto__":{"polluted":true},"constructor":"bad"}'
    )
  ).toEqual({ ok: true })
  expect(parseUiCookieHeader('ui=[1,2,3]')).toEqual({})
  expect(parseUiCookieHeader('ui="hello"')).toEqual({})
  expect(parseUiCookieHeader('ui=broken%')).toEqual({})
  expect(isSafeUiKey('__proto__')).toBe(false)
  expect(isSafeUiKey('constructor')).toBe(false)
  expect(isSafeUiKey('prototype')).toBe(false)
  expect(isSafeUiKey('')).toBe(false)
  expect(isSafeUiKey('themePickerOpen')).toBe(true)
})

test('supports get, has, all, set, patch, remove, clear, and deduplicated writes', () => {
  const memory = createMemoryStorage('other=abc', true)
  const store = createUiCookieStore(memory.storage)
  const seen: Record<string, unknown>[] = []
  const unsubscribe = store.subscribe((state) => seen.push(state))

  expect(store.name).toBe('ui')
  expect(store.all()).toEqual({})
  expect(store.has('themePickerOpen')).toBe(false)
  expect(store.get('missing', 42)).toBe(42)

  expect(store.set('themePickerOpen', true)).toBe(true)
  expect(store.has('themePickerOpen')).toBe(true)
  expect(store.get<boolean>('themePickerOpen')).toBe(true)
  expect(memory.writes[0]).toContain('Path=/; SameSite=Lax; Secure')

  expect(store.set('themePickerOpen', true)).toBe(true)
  expect(memory.writes.length).toBe(1)

  expect(
    store.patch({
      themePickerScroll: 240,
      sidebar: 'narrow',
      __proto__: { bad: true }
    })
  ).toBe(true)
  expect(store.all()).toEqual({
    themePickerOpen: true,
    themePickerScroll: 240,
    sidebar: 'narrow'
  })

  expect(store.remove('themePickerOpen', 'themePickerScroll')).toBe(true)
  expect(store.all()).toEqual({ sidebar: 'narrow' })

  store.remove('nonexistent')
  expect(memory.writes.length).toBe(3)

  store.clear()
  expect(store.all()).toEqual({})
  expect(memory.getHeader()).toBe('other=abc')
  expect(memory.writes[3]).toContain('Max-Age=0')

  unsubscribe()
  store.set('afterUnsub', 1)
  expect(seen.length).toBe(4)
})

test('rejects unsafe keys, unserializable values, and oversized payloads without corrupting state', () => {
  const memory = createMemoryStorage()
  const store = createUiCookieStore(memory.storage)

  expect(store.set('__proto__', { polluted: true })).toBe(false)
  expect(store.set('keep', 'yes')).toBe(true)

  const circular: Record<string, unknown> = {}

  circular.self = circular
  expect(store.set('bad', circular)).toBe(false)
  expect(store.all()).toEqual({ keep: 'yes' })

  expect(store.set('huge', 'x'.repeat(MAX_UI_COOKIE_BYTES))).toBe(false)
  expect(store.all()).toEqual({ keep: 'yes' })
})
