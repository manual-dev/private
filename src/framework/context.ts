import { AsyncLocalStorage } from 'node:async_hooks'

import type { RequestContext } from './types.ts'
import type { Server } from 'bun'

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

export function getSafeRedirectLocation(request: Request): string {
  const referer = request.headers.get('referer')
  const url = referer ? URL.parse(referer) : undefined

  if (!url || url.host !== getRequestHost(request)) {
    return '/'
  }

  return `${url.pathname}${url.search}`
}

export function publish(topic: string): void {
  activeServer?.publish(topic, topic)
}
