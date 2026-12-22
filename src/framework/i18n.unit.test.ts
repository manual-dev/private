import { getLanguage, isLocale } from './i18n.ts'
import { buildMessages } from './plugins/i18n.ts'

import { expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

test('falls back to English for missing or invalid locale cookies', () => {
  expect(getLanguage('').locale).toBe('en')
  expect(getLanguage('dforum-locale=zz').locale).toBe('en')
  expect(isLocale('en')).toBe(true)
  expect(isLocale('zz')).toBe(false)
})

test('scopes duplicate unprefixed keys per view and falls back to English', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'i18n-scope-test-'))
  const viewsDir = path.join(root, 'views')
  const messagesDir = path.join(root, 'messages')
  const outDir = path.join(root, 'out')

  try {
    mkdirSync(path.join(viewsDir, 'Alpha'), { recursive: true })
    mkdirSync(path.join(viewsDir, 'Beta'), { recursive: true })
    mkdirSync(path.join(messagesDir, 'Alpha'), { recursive: true })

    writeFileSync(
      path.join(viewsDir, 'Alpha', 'messages.json'),
      JSON.stringify({ title: 'alpha en' })
    )
    writeFileSync(
      path.join(viewsDir, 'Beta', 'messages.json'),
      JSON.stringify({ title: 'beta en' })
    )
    writeFileSync(
      path.join(messagesDir, 'Alpha', 'es.json'),
      JSON.stringify({ title: 'alpha es' })
    )

    await buildMessages({ viewsDir, messagesDir, outDir })

    const [alpha, beta] = (await Promise.all([
      import(pathToFileURL(path.join(outDir, 'views/Alpha.js')).href),
      import(pathToFileURL(path.join(outDir, 'views/Beta.js')).href)
    ])) as [
      { title: (inputs?: Record<string, never>, opts?: { locale?: string }) => string },
      { title: (inputs?: Record<string, never>, opts?: { locale?: string }) => string }
    ]

    expect(alpha.title({}, { locale: 'en' })).toBe('alpha en')
    expect(alpha.title({}, { locale: 'es' })).toBe('alpha es')
    expect(beta.title({}, { locale: 'es' })).toBe('beta en')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('compiles unprefixed plural messages for nested views across any language', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'i18n-plural-test-'))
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
