import type { UiCookieState } from '../ui-cookie.ts'

export interface UiCookieApi {
  get<T = unknown>(key: string): T | undefined
  get<T>(key: string, fallback: T): T
  set(key: string, value: unknown): void
  remove(...keys: string[]): void
}

function read(): UiCookieState {
  const match = /(?:^|;\s*)ui=([^;]*)/.exec(document.cookie)

  if (!match) {
    return {}
  }

  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(match[1]))

    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed)
    ) {
      return parsed as UiCookieState
    }
  } catch {}

  return {}
}

function write(state: UiCookieState): void {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  const hasKeys = Object.keys(state).length > 0

  document.cookie = hasKeys
    ? `ui=${encodeURIComponent(JSON.stringify(state))}; Path=/; SameSite=Lax${secure}`
    : `ui=; Path=/; Max-Age=0; SameSite=Lax${secure}`
}

export const UI_COOKIE: UiCookieApi = {
  get<T = unknown>(key: string, fallback?: T): T | undefined {
    const state = read()

    return Object.hasOwn(state, key) ? (state[key] as T) : fallback
  },
  set(key: string, value: unknown): void {
    const state = read()

    if (value === undefined) {
      delete state[key]
    } else {
      state[key] = value
    }

    write(state)
  },
  remove(...keys: string[]): void {
    const state = read()

    for (const key of keys) {
      delete state[key]
    }

    write(state)
  }
}

window.UI_COOKIE = UI_COOKIE
