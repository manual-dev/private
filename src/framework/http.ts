import {
  getRequestHost,
  parseUiCookie,
  requests,
  setServer
} from './context.ts'
import { actionHandler } from './handlers/action.ts'
import { staticHandler } from './handlers/static.ts'
import { viewHandler } from './handlers/view.tsx'
import { websocketHandler } from './handlers/websocket.ts'
import { getLanguage } from './i18n.ts'
import {
  MAX_REQUEST_BODY_SIZE,
  serveUpload,
  serveUploadVariant
} from './uploads.ts'

import { constants } from 'node:http2'
import { views as defaultViews } from 'virtual:views'

import type { RequestContext } from './context.ts'
import type { ViewEntry } from './jsx.ts'
import type { Server } from 'bun'

export interface HttpServerOptions {
  staticDir?: string
  publicDir?: string
  port?: number
  host?: string
}

export interface CreateRoutesOptions {
  views?: Record<string, ViewEntry>
}

type RouteHandler = (request: Request) => Promise<Response>
type RouteTable = Record<string, RouteHandler>

const cspHeader = Bun.env.CSP_HEADER_VALUE || "frame-ancestors 'self'"

function withCsp(response: Response): Response {
  if (!response.headers.has('Content-Security-Policy')) {
    response.headers.set('Content-Security-Policy', cspHeader)
  }

  return response
}

function forbidden(): Response {
  return withCsp(
    new Response('Forbidden', {
      status: constants.HTTP_STATUS_FORBIDDEN
    })
  )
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

function serveDir(dir: string, prefix: string): RouteHandler {
  return async (request: Request) =>
    isAllowedRequest(request)
      ? withCsp(await staticHandler(request, dir, prefix))
      : forbidden()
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
    return withCsp(
      new Response('Method not allowed', {
        status: constants.HTTP_STATUS_METHOD_NOT_ALLOWED,
        headers: { Allow: method }
      })
    )
  }

  try {
    const cookie = request.headers.get('cookie') ?? ''
    const language = getLanguage(cookie)
    const context: RequestContext = {
      request,
      params,
      statusCode: 0,
      headers: new Headers({ 'Content-Language': language.locale }),
      ui: parseUiCookie(cookie),
      ...language
    }

    return withCsp(await requests.run(context, handler))
  } catch (error) {
    console.error(error)

    return withCsp(
      new Response('Internal server error', {
        status: constants.HTTP_STATUS_INTERNAL_SERVER_ERROR
      })
    )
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
      handler = (request) =>
        runRequest(request, 'GET', () => viewHandler(view))
      handlers.set(view.render, handler)
    }

    table[route] = handler
  }

  return table
}

function upgradeLiveSocket(
  request: Request,
  server: Server<undefined>
): Response | undefined {
  if (!request.headers.get('origin') || !isAllowedRequest(request)) {
    return forbidden()
  }

  return server.upgrade(request)
    ? undefined
    : new Response('WebSocket upgrade failed', {
        status: constants.HTTP_STATUS_BAD_REQUEST
      })
}

function guardRoute(handler: RouteHandler): RouteHandler {
  return async (request: Request) =>
    isAllowedRequest(request)
      ? withCsp(await handler(request))
      : forbidden()
}

export function startHttpServer({
  staticDir,
  publicDir,
  port,
  host = '127.0.0.1'
}: HttpServerOptions = {}): Server<undefined> {
  const server = Bun.serve<undefined>({
    hostname: host,
    ...(port !== undefined ? { port } : {}),
    maxRequestBodySize: MAX_REQUEST_BODY_SIZE,
    routes: {
      ...(staticDir
        ? { '/static/*': serveDir(staticDir, '/static/') }
        : {}),
      ...(publicDir
        ? { '/public/*': serveDir(publicDir, '/public/') }
        : {}),
      '/uploads/:key': guardRoute(serveUpload),
      '/uploads/:key/:file': guardRoute(serveUploadVariant),
      '/_ws': upgradeLiveSocket,
      ...createRoutes()
    },
    fetch() {
      return withCsp(
        new Response('Not found', {
          status: constants.HTTP_STATUS_NOT_FOUND
        })
      )
    },
    websocket: websocketHandler
  })

  setServer(server)
  process.stdout.write(
    `Bun app is listening on http://${host}:${server.port}\n`
  )

  return server
}
