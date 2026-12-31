import {
  getRequestHost,
  getRequestInitializer,
  requests
} from './context.ts'
import {
  AuthenticationError,
  InvalidSessionError,
  NotAllowedError,
  SESSION_COOKIE_NAME
} from './database.ts'
import { actionHandler } from './handlers/action.ts'
import { viewHandler } from './handlers/view.tsx'
import { MAX_REQUEST_BODY_SIZE } from './uploads.ts'

import { constants } from 'node:http2'
import { views as defaultViews } from 'virtual:views'

import type { RequestContext } from './context.ts'
import type { ViewEntry } from './jsx.ts'
import type { Server } from 'bun'

export interface HttpServerOptions {
  port?: number
  host?: string
}

export interface CreateRoutesOptions {
  views?: Record<string, ViewEntry>
}

type RouteHandler = (request: Request) => Promise<Response>
type RouteTable = Record<string, RouteHandler>

function forbidden(): Response {
  return new Response('Forbidden', {
    status: constants.HTTP_STATUS_FORBIDDEN
  })
}

function readCookie(request: Request, name: string): string | undefined {
  const cookie = request.headers.get('cookie')
  if (!cookie) {
    return undefined
  }
  return new Bun.CookieMap(cookie).get(name) ?? undefined
}

function isAllowedRequest(request: Request): boolean {
  const site = request.headers.get('sec-fetch-site')
  const dest = request.headers.get('sec-fetch-dest')
  const allowCrossSiteFrame =
    request.method === 'GET' &&
    (dest === 'document' || dest === 'iframe')

  if (
    site &&
    site !== 'same-origin' &&
    site !== 'none' &&
    !allowCrossSiteFrame
  ) {
    return false
  }

  const origin = request.headers.get('origin')

  return (
    !origin || URL.parse(origin)?.host === getRequestHost(request)
  )
}

function mapErrorStatus(error: unknown): number | null {
  if (
    error instanceof AuthenticationError ||
    error instanceof InvalidSessionError
  ) {
    return constants.HTTP_STATUS_UNAUTHORIZED
  }
  if (error instanceof NotAllowedError) {
    return constants.HTTP_STATUS_FORBIDDEN
  }
  return null
}

export async function runRequest(
  request: Request,
  method: 'GET' | 'POST',
  handler: () => Response | Promise<Response>,
  params: Record<string, string | undefined> = {}
): Promise<Response> {
  if (!isAllowedRequest(request)) {
    return forbidden()
  }

  if (request.method !== method) {
    return new Response('Method not allowed', {
      status: constants.HTTP_STATUS_METHOD_NOT_ALLOWED,
      headers: { Allow: method }
    })
  }

  const context: RequestContext = {
    request,
    params,
    statusCode: 0,
    headers: new Headers({ 'Content-Language': 'en' }),
    authToken: readCookie(request, SESSION_COOKIE_NAME)
  }

  try {
    return await requests.run(context, async () => {
      const init = getRequestInitializer()
      if (init) {
        await init(context)
      }
      return handler()
    })
  } catch (error) {
    const status = mapErrorStatus(error)
    if (status) {
      return new Response(
        status === constants.HTTP_STATUS_UNAUTHORIZED
          ? 'Unauthorized'
          : 'Forbidden',
        { status }
      )
    }

    console.error(error)

    return new Response('Internal server error', {
      status: constants.HTTP_STATUS_INTERNAL_SERVER_ERROR
    })
  } finally {
    if (context.dbSession) {
      await context.dbSession.closeSession().catch(() => {})
      context.dbSession = undefined
    }
  }
}

export function createRoutes({
  views = defaultViews
}: CreateRoutesOptions = {}): RouteTable {
  const handlers = new Map<ViewEntry['render'], RouteHandler>()
  const table: RouteTable = {
    '/api': (request) => runRequest(request, 'POST', actionHandler)
  }

  for (const [route, view] of Object.entries(views)) {
    let handler = handlers.get(view.render)

    if (!handler) {
      handler = (request) => {
        const params = (
          request as Request & {
            params?: Record<string, string | undefined>
          }
        ).params

        return runRequest(
          request,
          'GET',
          () => viewHandler(view),
          params ?? {}
        )
      }
      handlers.set(view.render, handler)
    }

    table[route] = handler
  }

  return table
}

export function startHttpServer({
  port,
  host = '127.0.0.1'
}: HttpServerOptions = {}): Server<undefined> {
  const server = Bun.serve<undefined>({
    hostname: host,
    ...(port !== undefined ? { port } : {}),
    maxRequestBodySize: MAX_REQUEST_BODY_SIZE,
    routes: createRoutes(),
    fetch() {
      return new Response('Not found', {
        status: constants.HTTP_STATUS_NOT_FOUND
      })
    }
  })

  process.stdout.write(
    `Bun app is listening on http://${host}:${server.port}\n`
  )

  return server
}
