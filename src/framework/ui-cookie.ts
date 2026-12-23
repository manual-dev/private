export const UI_COOKIE_NAME = 'ui'
export const MAX_UI_COOKIE_BYTES = 3800

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const textEncoder = new TextEncoder()

export type UiCookieState = Record<string, unknown>
export type UiCookieListener = (state: UiCookieState) => void

export interface UiCookieApi {
  readonly name: string
  all(): UiCookieState
  has(key: string): boolean
  get<T = unknown>(key: string): T | undefined
  get<T>(key: string, fallback: T): T
  set(key: string, value: unknown): boolean
  patch(updates: UiCookieState): boolean
  remove(...keys: string[]): boolean
  clear(): void
  subscribe(listener: UiCookieListener): () => void
}

export interface UiCookieStorage {
  readCookieHeader(): string
  writeCookie(header: string): void
  isSecure?: () => boolean
}

export function isSafeUiKey(key: string): boolean {
  return key.length > 0 && !UNSAFE_KEYS.has(key)
}

function sanitizeUiObject(raw: Record<string, unknown>): UiCookieState {
  const clean: UiCookieState = {}

  for (const [key, value] of Object.entries(raw)) {
    if (isSafeUiKey(key) && value !== undefined) {
      clean[key] = value
    }
  }

  return clean
}

function cloneUiState(state: UiCookieState): UiCookieState {
  const copy: UiCookieState = {}

  for (const [key, value] of Object.entries(state)) {
    if (isSafeUiKey(key) && value !== undefined) {
      copy[key] = value
    }
  }

  return copy
}

export function readCookieFromHeader(
  cookieHeader: string,
  name: string
): string | undefined {
  if (!cookieHeader) {
    return undefined
  }

  const prefix = `${name}=`

  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim()

    if (trimmed.startsWith(prefix)) {
      return trimmed.slice(prefix.length)
    }
  }

  return undefined
}

export function parseUiCookieValue(
  raw: string | null | undefined
): UiCookieState {
  if (!raw || raw.length > MAX_UI_COOKIE_BYTES * 2) {
    return {}
  }

  try {
    const decoded = raw.startsWith('{') ? raw : decodeURIComponent(raw)
    const parsed: unknown = JSON.parse(decoded)

    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed)
    ) {
      return sanitizeUiObject(parsed as Record<string, unknown>)
    }
  } catch {
    return {}
  }

  return {}
}

export function parseUiCookieHeader(
  cookieHeader = '',
  name = UI_COOKIE_NAME
): UiCookieState {
  return parseUiCookieValue(readCookieFromHeader(cookieHeader, name))
}

function encodeUiCookieValue(state: UiCookieState): string | null {
  try {
    const json = JSON.stringify(state)

    if (typeof json !== 'string') {
      return null
    }

    return encodeURIComponent(json)
  } catch {
    return null
  }
}

function formatCookieAssignment(
  name: string,
  encodedValue: string,
  secure: boolean,
  maxAge?: number
): string {
  const parts = [`${name}=${encodedValue}`, 'Path=/', 'SameSite=Lax']

  if (maxAge !== undefined) {
    parts.push(`Max-Age=${maxAge}`)
  }

  if (secure) {
    parts.push('Secure')
  }

  return parts.join('; ')
}

function notifyUiListeners(
  listeners: Set<UiCookieListener>,
  state: UiCookieState
): void {
  for (const listener of listeners) {
    listener(cloneUiState(state))
  }
}

function readCurrentRaw(
  storage: UiCookieStorage,
  name: string
): string | undefined {
  return readCookieFromHeader(storage.readCookieHeader(), name)
}

function readCurrentState(
  storage: UiCookieStorage,
  name: string
): UiCookieState {
  return parseUiCookieValue(readCurrentRaw(storage, name))
}

function commitUiState(
  storage: UiCookieStorage,
  name: string,
  listeners: Set<UiCookieListener>,
  next: UiCookieState
): boolean {
  const clean = sanitizeUiObject(next)
  const keys = Object.keys(clean)
  const secure = storage.isSecure?.() ?? false
  const currentRaw = readCurrentRaw(storage, name)

  if (keys.length === 0) {
    if (currentRaw !== undefined) {
      storage.writeCookie(formatCookieAssignment(name, '', secure, 0))
      notifyUiListeners(listeners, clean)
    }

    return true
  }

  const encoded = encodeUiCookieValue(clean)

  if (encoded === null) {
    return false
  }

  const pairBytes = textEncoder.encode(`${name}=${encoded}`).byteLength

  if (pairBytes > MAX_UI_COOKIE_BYTES) {
    return false
  }

  if (currentRaw !== encoded) {
    storage.writeCookie(formatCookieAssignment(name, encoded, secure))
    notifyUiListeners(listeners, clean)
  }

  return true
}

function getUiValue<T = unknown>(
  storage: UiCookieStorage,
  name: string,
  key: string,
  fallback?: T
): T | undefined {
  if (!isSafeUiKey(key)) {
    return fallback
  }

  const state = readCurrentState(storage, name)

  if (Object.hasOwn(state, key)) {
    return state[key] as T
  }

  return fallback
}

export function createUiCookieStore(
  storage: UiCookieStorage,
  name = UI_COOKIE_NAME
): UiCookieApi {
  const listeners = new Set<UiCookieListener>()

  return {
    name,
    all(): UiCookieState {
      return cloneUiState(readCurrentState(storage, name))
    },
    has(key: string): boolean {
      return (
        isSafeUiKey(key) &&
        Object.hasOwn(readCurrentState(storage, name), key)
      )
    },
    get<T = unknown>(key: string, fallback?: T): T | undefined {
      return getUiValue<T>(storage, name, key, fallback)
    },
    set(key: string, value: unknown): boolean {
      if (!isSafeUiKey(key)) {
        return false
      }

      const next = readCurrentState(storage, name)

      if (value === undefined) {
        delete next[key]
      } else {
        next[key] = value
      }

      return commitUiState(storage, name, listeners, next)
    },
    patch(updates: UiCookieState): boolean {
      if (
        !updates ||
        typeof updates !== 'object' ||
        Array.isArray(updates)
      ) {
        return false
      }

      const next = readCurrentState(storage, name)

      for (const [key, value] of Object.entries(updates)) {
        if (!isSafeUiKey(key)) {
          continue
        }

        if (value === undefined) {
          delete next[key]
        } else {
          next[key] = value
        }
      }

      return commitUiState(storage, name, listeners, next)
    },
    remove(...keys: string[]): boolean {
      const next = readCurrentState(storage, name)
      let changed = false

      for (const key of keys) {
        if (isSafeUiKey(key) && Object.hasOwn(next, key)) {
          delete next[key]
          changed = true
        }
      }

      if (!changed) {
        return true
      }

      return commitUiState(storage, name, listeners, next)
    },
    clear(): void {
      commitUiState(storage, name, listeners, {})
    },
    subscribe(listener: UiCookieListener): () => void {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    }
  }
}
