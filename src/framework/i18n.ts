import { getContext } from './context.ts'

import { createIntl } from '@formatjs/intl'
import path from 'node:path'

import type { LanguageContext } from './types.ts'
import type { IntlShape } from '@formatjs/intl'

const localeDirectory = path.resolve('src/app/locales')
const catalogs = new Map<string, IntlShape>([
  [
    'en',
    createIntl({ locale: 'en', defaultLocale: 'en', messages: {} })
  ]
])

const localeFiles = [
  ...new Bun.Glob('*.json').scanSync(localeDirectory)
]
const loadedCatalogs = await Promise.all(
  localeFiles.map(async (file) => ({
    locale: new Intl.Locale(path.basename(file, '.json')).toString(),
    messages: (await Bun.file(
      path.join(localeDirectory, file)
    ).json()) as Record<string, string>
  }))
)

for (const { locale, messages } of loadedCatalogs) {
  catalogs.set(
    locale,
    createIntl({ locale, defaultLocale: 'en', messages })
  )
}

export const locales = [...catalogs.keys()]

export function isLocale(locale: unknown): locale is string {
  return typeof locale === 'string' && catalogs.has(locale)
}

export function getLanguage(cookie = ''): LanguageContext {
  const selected = cookie
    ? new Bun.CookieMap(cookie).get('dforum-locale')
    : undefined
  const locale = isLocale(selected) ? selected : 'en'

  return { locale, intl: catalogs.get(locale)! }
}

type Translate = IntlShape['formatMessage']

export const t = ((...args: Parameters<Translate>) =>
  getContext().intl.formatMessage(...args)) as Translate
