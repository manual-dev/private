import { AsyncLocalStorage } from 'node:async_hooks'

import type { Server } from 'bun'

export const UI_COOKIE = 'ui'
const MAX_UI_COOKIE_LENGTH = 4096

export interface RequestContext {
  request: Request
  params: Record<string, string | undefined>
  statusCode: number
  headers: Headers
  locale: string
  ui: Record<string, unknown>
  csrfToken?: string
  head?: string[]
  icons?: Map<string, string>
}

export function parseUiCookie(
  cookieHeader = ''
): Record<string, unknown> {
  if (!cookieHeader) {
    return {}
  }

  const raw = new Bun.CookieMap(cookieHeader).get(UI_COOKIE)

  if (!raw || raw.length > MAX_UI_COOKIE_LENGTH) {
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
      return parsed as Record<string, unknown>
    }
  } catch {
    return {}
  }

  return {}
}

export const requests = new AsyncLocalStorage<RequestContext>()

let activeServer: Server<undefined> | undefined

export function setServer(server: Server<undefined>): void {
  activeServer = server
}

export function getContext(): RequestContext {
  const context = requests.getStore()

  if (!context) {
    throw new Error(
      'Request context is only available during a request.'
    )
  }

  return context
}

export function getRequestHost(request: Request): string | null {
  return (
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    request.headers.get('host')
  )
}

export function getRefererPath(request: Request): string {
  const url = URL.parse(request.headers.get('referer') ?? '')

  return url ? `${url.pathname}${url.search}` : '/'
}

export function publish(topic: string): void {
  activeServer?.publish(topic, topic)
}
