import { m } from '#messages'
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
  expect(isLocale('es')).toBe(true)
  expect(isLocale('zz')).toBe(false)
  expect(getLanguage('dforum-locale=es').locale).toBe('es')
  expect(getLanguage('dforum-locale=zz').locale).toBe('en')
})

test('resolves translated strings and falls back to English per request context', () => {
  expect(String(runWithLocale('en', () => m.home_title()))).toBe(
    'dforums'
  )
  expect(String(runWithLocale('es', () => m.home_title()))).toBe(
    'dforum'
  )
  expect(String(runWithLocale('es', () => m.assets_title()))).toBe(
    'colocated view assets'
  )
})

test('compiles colocated English messages.json with mirrored translation files', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'dforum-i18n-test-'))
  const viewsDir = path.join(root, 'views')
  const messagesDir = path.join(root, 'messages')
  const outDir = path.join(root, 'out')
  const threadViewDir = path.join(viewsDir, 'Thread')
  const threadMessagesDir = path.join(messagesDir, 'Thread')

  try {
    mkdirSync(threadViewDir, { recursive: true })
    mkdirSync(threadMessagesDir, { recursive: true })
    writeFileSync(
      path.join(threadViewDir, 'messages.json'),
      JSON.stringify({
        reply_count: [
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
        reply_count: [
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
        reply_count: [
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
      pathToFileURL(path.join(outDir, 'messages.js')).href
    )) as {
      m: {
        reply_count: (
          inputs: { count: number },
          options?: { locale?: string }
        ) => string
      }
    }

    expect(
      compiled.m.reply_count({ count: 1 }, { locale: 'en' })
    ).toBe('1 reply')
    expect(
      compiled.m.reply_count({ count: 5 }, { locale: 'en' })
    ).toBe('5 replies')
    expect(
      compiled.m.reply_count({ count: 1 }, { locale: 'es' })
    ).toBe('1 respuesta')
    expect(
      compiled.m.reply_count({ count: 5 }, { locale: 'es' })
    ).toBe('5 respuestas')
    expect(
      compiled.m.reply_count({ count: 0 }, { locale: 'fr' })
    ).toBe('0 réponse')
    expect(
      compiled.m.reply_count({ count: 5 }, { locale: 'fr' })
    ).toBe('5 réponses')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
