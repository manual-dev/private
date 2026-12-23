import { parseUiCookie, requests } from './context.ts'
import { createMessagesProxy, getLanguage, isLocale } from './i18n.ts'
import {
  buildMessagesProxyModule,
  collectLocales
} from './plugins/i18n.ts'

import { expect, test } from 'bun:test'
import {
  mkdtempSync,
  mkdirSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

function withLocale<T>(locale: string, fn: () => T): T {
  return requests.run(
    {
      request: new Request('http://localhost/'),
      params: {},
      statusCode: 0,
      headers: new Headers(),
      locale,
      ui: {}
    },
    fn
  )
}

test('falls back to English for missing or invalid locale cookies', () => {
  expect(getLanguage('').locale).toBe('en')
  expect(getLanguage('dforum-locale=zz').locale).toBe('en')
  expect(isLocale('en')).toBe(true)
  expect(isLocale('zz')).toBe(false)
})

test('parses plain JSON ui cookie safely', () => {
  expect(parseUiCookie('')).toEqual({})
  expect(parseUiCookie('ui=%7B%22themePickerOpen%22%3Atrue%7D')).toEqual(
    { themePickerOpen: true }
  )
  expect(parseUiCookie('ui={"themePickerOpen":true}')).toEqual({
    themePickerOpen: true
  })
  expect(parseUiCookie('ui=%5B1%2C2%5D')).toEqual({})
  expect(parseUiCookie('ui=not-json')).toEqual({})
})

test('proxies view messages to active locale with English fallback', () => {
  const messages = createMessagesProxy(
    {
      title: 'Hello',
      onlyEn: 'English only',
      greet: ({ name }: { name: string }) => `Hi, ${name}`
    },
    {
      es: {
        title: 'Hola',
        greet: ({ name }: { name: string }) => `Hola, ${name}`
      }
    }
  )

  expect(messages.title).toBe('Hello')
  expect(messages.greet({ name: 'Ada' })).toBe('Hi, Ada')

  withLocale('es', () => {
    expect(messages.title).toBe('Hola')
    expect(messages.onlyEn).toBe('English only')
    expect(messages.greet({ name: 'Ada' })).toBe('Hola, Ada')
  })

  withLocale('fr', () => {
    expect(messages.title).toBe('Hello')
  })
})

test('discovers locales and builds Proxy wrapper modules for translated views', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'i18n-test-'))
  const messagesDir = path.join(root, 'messages')

  try {
    mkdirSync(path.join(messagesDir, 'Alpha'), { recursive: true })
    mkdirSync(path.join(messagesDir, 'Forum/Thread'), {
      recursive: true
    })
    writeFileSync(
      path.join(messagesDir, 'Alpha', 'es.ts'),
      "export default { title: 'Hola' }\n"
    )
    writeFileSync(
      path.join(messagesDir, 'Forum/Thread', 'fr.ts'),
      "export default { title: 'Bonjour' }\n"
    )

    expect(collectLocales(messagesDir)).toEqual(['en', 'es', 'fr'])

    const code = buildMessagesProxyModule({
      scope: 'Forum/Thread',
      messagesFile: '/views/Forum/Thread/messages.ts',
      messagesDir,
      runtimePath: '/framework/i18n.ts'
    })

    expect(code).toContain(
      'import base from "/views/Forum/Thread/messages.ts?raw"'
    )
    expect(code).toContain('"fr": L0')
    expect(code).toContain(
      'export default createMessagesProxy(base, {'
    )

    expect(
      buildMessagesProxyModule({
        scope: 'Untranslated',
        messagesFile: '/views/Untranslated/messages.ts',
        messagesDir
      })
    ).toBeUndefined()
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
