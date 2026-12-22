import { getContext } from './context.ts'
import {
  isLocale as isParaglideLocale,
  locales as paraglideLocales,
  overwriteGetLocale
} from '../../dist/i18n/runtime.js'

import type { LanguageContext } from './types.ts'
import type { Locale } from '../../dist/i18n/runtime.js'

overwriteGetLocale(() => getContext().locale as Locale)

export const locales: string[] = [...paraglideLocales]

export function isLocale(locale: unknown): locale is Locale {
  return isParaglideLocale(locale)
}

export function getLanguage(cookie = ''): LanguageContext {
  const selected = cookie
    ? new Bun.CookieMap(cookie).get('dforum-locale')
    : undefined
  const locale = isLocale(selected) ? selected : 'en'

  return { locale }
}
