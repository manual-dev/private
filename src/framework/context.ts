import { UI_COOKIE_NAME, parseUiCookieHeader } from './ui-cookie.ts'

import { AsyncLocalStorage } from 'node:async_hooks'

import type { UiCookieState } from './ui-cookie.ts'
import type { Server } from 'bun'

export const UI_COOKIE = UI_COOKIE_NAME

export interface RequestContext {
  request: Request
  params: Record<string, string | undefined>
  statusCode: number
  headers: Headers
  ui: UiCookieState
  csrfToken?: string
  headString?: string
  icons?: Map<string, string>
  subscriptions?: Set<string>
}

export function parseUiCookie(cookieHeader = ''): UiCookieState {
  return parseUiCookieHeader(cookieHeader)
}

export const requests = new AsyncLocalStorage<RequestContext>()

let activeServer: Server<undefined> | undefined

export function setServer(server: Server<undefined>): void {
  activeServer = server
}

const CSRF_COOKIE_NAME = '_dforum_csrf'

export function setCsrfCookie(context: RequestContext): string {
  if (context.csrfToken) {
    return context.csrfToken
  }

  const token = Bun.CSRF.generate()
  const isHttps =
    context.request.headers.get('x-forwarded-proto') === 'https' ||
    context.request.url.startsWith('https://')
  const secure = isHttps ? '; Secure' : ''

  context.csrfToken = token
  context.headers.append(
    'Set-Cookie',
    `${CSRF_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; SameSite=Strict; HttpOnly${secure}`
  )

  return token
}

export function readCsrfCookie(request: Request): string | undefined {
  const cookie = request.headers.get('cookie')

  if (!cookie) {
    return undefined
  }

  return new Bun.CookieMap(cookie).get(CSRF_COOKIE_NAME) ?? undefined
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

export function subscribe(topic: string): void {
  const trimmed = topic.trim()

  if (!trimmed) {
    return
  }

  const context = getContext()

  ;(context.subscriptions ??= new Set()).add(trimmed)
}

export function publish(topic: string): void {
  activeServer?.publish(topic, topic)
}
