import { getContext, requests } from './context.ts'

import { locales as discoveredLocales } from 'virtual:i18n'

export interface LanguageContext {
  locale: string
}

export const locales: string[] = [...discoveredLocales]
const localeSet = new Set(locales)

export function isLocale(locale: unknown): locale is string {
  return typeof locale === 'string' && localeSet.has(locale)
}

export function getLanguage(cookie = ''): LanguageContext {
  const selected = cookie
    ? new Bun.CookieMap(cookie).get('dforum-locale')
    : undefined

  return { locale: isLocale(selected) ? selected : 'en' }
}

export function createMessagesProxy<T extends Record<string, unknown>>(
  base: T,
  translations: Record<string, Partial<T>>
): T {
  return new Proxy(base, {
    get(target, prop) {
      const locale = requests.getStore()?.locale
      const translated = locale ? translations[locale] : undefined

      if (translated && Object.hasOwn(translated, prop)) {
        return translated[prop as keyof T]
      }

      return Reflect.get(target, prop)
    }
  })
}

export function getLocale(): string {
  return getContext().locale
}
