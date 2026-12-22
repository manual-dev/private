import './plugins/messages.ts'

import { requests } from './context.ts'
import { getLanguage, isLocale, locales } from './i18n.ts'
import { buildMessages } from './plugins/i18n.ts'

import { expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import type { RequestContext } from './types.ts'

function runWithLocale<T>(locale: string, fn: () => T): T {
  const context = {
    request: new Request('http://localhost/'),
    headers: new Headers(),
    params: {},
    statusCode: 0,
    locale
  } as RequestContext

  return requests.run(context, fn)
}

test('discovers locales from mirrored app/messages files', () => {
  expect(locales).toContain('en')
  expect(locales).toContain('es')
  expect(locales).toContain('fr')
  expect(isLocale('es')).toBe(true)
  expect(isLocale('zz')).toBe(false)
  expect(getLanguage('dforum-locale=es').locale).toBe('es')
  expect(getLanguage('dforum-locale=zz').locale).toBe('en')
})

test('scopes duplicate unprefixed keys per view and falls back to English', async () => {
  const [{ default: assets }, { default: home }] = await Promise.all([
    import('../app/views/Assets/messages'),
    import('../app/views/Home/messages')
  ])

  expect(String(runWithLocale('en', () => home.title()))).toBe(
    'dforums'
  )
  expect(String(runWithLocale('es', () => home.title()))).toBe(
    'dforum'
  )
  expect(String(runWithLocale('es', () => assets.title()))).toBe(
    'colocated view assets'
  )
})

test('compiles unprefixed plural messages for nested views across any language', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'dforum-i18n-test-'))
  const viewsDir = path.join(root, 'views')
  const messagesDir = path.join(root, 'messages')
  const outDir = path.join(root, 'out')
  const threadViewDir = path.join(viewsDir, 'Forum', 'Thread')
  const threadMessagesDir = path.join(messagesDir, 'Forum', 'Thread')

  try {
    mkdirSync(threadViewDir, { recursive: true })
    mkdirSync(threadMessagesDir, { recursive: true })
    writeFileSync(
      path.join(threadViewDir, 'messages.json'),
      JSON.stringify({
        replyCount: [
          {
            declarations: [
              'input count',
              'local cat = count: plural'
            ],
            selectors: ['cat'],
            match: {
              'cat=one': '1 reply',
              'cat=*': '{count} replies'
            }
          }
        ]
      })
    )
    writeFileSync(
      path.join(threadMessagesDir, 'es.json'),
      JSON.stringify({
        replyCount: [
          {
            declarations: [
              'input count',
              'local cat = count: plural'
            ],
            selectors: ['cat'],
            match: {
              'cat=one': '1 respuesta',
              'cat=*': '{count} respuestas'
            }
          }
        ]
      })
    )
    writeFileSync(
      path.join(threadMessagesDir, 'fr.json'),
      JSON.stringify({
        replyCount: [
          {
            declarations: [
              'input count',
              'local cat = count: plural'
            ],
            selectors: ['cat'],
            match: {
              'cat=one': '{count} réponse',
              'cat=*': '{count} réponses'
            }
          }
        ]
      })
    )

    await buildMessages({ viewsDir, messagesDir, outDir })

    const compiled = (await import(
      pathToFileURL(path.join(outDir, 'views/Forum/Thread.js')).href
    )) as {
      replyCount: (
        inputs: { count: number },
        options?: { locale?: string }
      ) => string
    }

    expect(
      compiled.replyCount({ count: 1 }, { locale: 'en' })
    ).toBe('1 reply')
    expect(
      compiled.replyCount({ count: 5 }, { locale: 'en' })
    ).toBe('5 replies')
    expect(
      compiled.replyCount({ count: 1 }, { locale: 'es' })
    ).toBe('1 respuesta')
    expect(
      compiled.replyCount({ count: 5 }, { locale: 'es' })
    ).toBe('5 respuestas')
    expect(
      compiled.replyCount({ count: 0 }, { locale: 'fr' })
    ).toBe('0 réponse')
    expect(
      compiled.replyCount({ count: 5 }, { locale: 'fr' })
    ).toBe('5 réponses')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
