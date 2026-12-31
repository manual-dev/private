import { roundImageSize } from './imageproxy.ts'

import { AsyncLocalStorage } from 'node:async_hooks'

import type { SurrealSession } from 'surrealdb'

export interface ScreenSize {
  width: number
  height: number
}

export interface RequestContext {
  request: Request
  url?: URL
  params: Record<string, string | undefined>
  statusCode: number
  headers: Headers
  csrfToken?: string
  authToken?: string
  authInvalid?: boolean
  dbSession?: SurrealSession
  db?: unknown
  currentUserPromise?: Promise<unknown>
  workspaceConfigPromise?: Promise<unknown>
  headString?: string
  spriteUrl?: string
  icons?: Map<string, string>
  subscriptions?: Set<string>
}

export type ChannelPublisher = (
  channel: string,
  data?: unknown
) => void

export type RequestInitializer = (context: RequestContext) => Promise<void>

export const requests = new AsyncLocalStorage<RequestContext>()

const whitespacePattern = /\s/
let activePublisher: ChannelPublisher | undefined
let activeBootId: string | undefined
let activeRequestInitializer: RequestInitializer | undefined

export function setRequestInitializer(
  init: RequestInitializer | undefined
): void {
  activeRequestInitializer = init
}

export function getRequestInitializer(): RequestInitializer | undefined {
  return activeRequestInitializer
}

export function setPublisher(
  publisher: ChannelPublisher | undefined
): void {
  activePublisher = publisher
}

export function setBootId(bootId: string | undefined): void {
  activeBootId = bootId
}

export function getBootId(): string | undefined {
  return activeBootId
}

function normalizeChannel(topic: string): string | undefined {
  const trimmed = topic.trim()

  if (!trimmed) {
    return undefined
  }

  if (whitespacePattern.test(trimmed)) {
    throw new Error(
      `Invalid channel name (whitespace is not allowed): "${trimmed}"`
    )
  }

  return trimmed
}

const CSRF_COOKIE_NAME = '_dforum_csrf'
export const SCREEN_COOKIE_NAME = '_dforum_screen'
const SCREEN_COOKIE_PATTERN = /^(\d{1,5})x(\d{1,5})$/

export function isHttpsRequest(request: Request): boolean {
  return (
    request.headers.get('x-forwarded-proto') === 'https' ||
    request.url.startsWith('https://')
  )
}

export function appendCookie(
  context: RequestContext,
  name: string,
  value: string,
  options: {
    maxAge?: number
    sameSite?: 'Strict' | 'Lax'
    httpOnly?: boolean
  } = {}
): void {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/']
  if (typeof options.maxAge === 'number') {
    parts.push(`Max-Age=${options.maxAge}`)
  }
  parts.push(`SameSite=${options.sameSite ?? 'Lax'}`)
  if (options.httpOnly !== false) {
    parts.push('HttpOnly')
  }
  if (isHttpsRequest(context.request)) {
    parts.push('Secure')
  }
  context.headers.append('Set-Cookie', parts.join('; '))
}

export function clearCookie(
  context: RequestContext,
  name: string,
  sameSite: 'Strict' | 'Lax' = 'Lax'
): void {
  const parts = [`${name}=`, 'Path=/', 'Max-Age=0', `SameSite=${sameSite}`, 'HttpOnly']
  if (isHttpsRequest(context.request)) {
    parts.push('Secure')
  }
  context.headers.append('Set-Cookie', parts.join('; '))
}

export function setCsrfCookie(context: RequestContext): string {
  if (context.csrfToken) {
    return context.csrfToken
  }

  const token = Bun.CSRF.generate()
  context.csrfToken = token
  appendCookie(context, CSRF_COOKIE_NAME, token, {
    sameSite: 'Strict',
    httpOnly: true
  })

  return token
}

export function readCsrfCookie(request: Request): string | undefined {
  const cookie = request.headers.get('cookie')

  if (!cookie) {
    return undefined
  }

  return new Bun.CookieMap(cookie).get(CSRF_COOKIE_NAME) ?? undefined
}

export function readScreenSize(): ScreenSize | undefined {
  const cookie = requests.getStore()?.request.headers.get('cookie')

  if (!cookie) {
    return undefined
  }

  const raw = new Bun.CookieMap(cookie).get(SCREEN_COOKIE_NAME)
  const match = raw ? SCREEN_COOKIE_PATTERN.exec(raw) : null

  if (!match) {
    return undefined
  }

  const width = roundImageSize(Number(match[1]))
  const height = roundImageSize(Number(match[2]))

  return width > 0 && height > 0 ? { width, height } : undefined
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

export function getRequestUrl(
  context: RequestContext = getContext()
): URL {
  if (!context.url) {
    context.url = new URL(context.request.url)
  }

  return context.url
}

export function getRequestHost(request: Request): string | null {
  return (
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    request.headers.get('host')
  )
}

export function getRefererPath(request: Request): string {
  const url = URL.parse(request.headers.get('referer') ?? '')

  if (!url || url.pathname.startsWith('//')) {
    return '/'
  }

  const expectedHost = getRequestHost(request)

  if (expectedHost && url.host !== expectedHost) {
    return '/'
  }

  return `${url.pathname}${url.search}`
}

export function subscribe(topic: string): void {
  const normalized = normalizeChannel(topic)

  if (!normalized) {
    return
  }

  const context = getContext()

  ;(context.subscriptions ??= new Set()).add(normalized)
}

export function publish(topic: string, data?: unknown): void {
  const normalized = normalizeChannel(topic)

  if (!normalized) {
    return
  }

  activePublisher?.(normalized, data)
}
