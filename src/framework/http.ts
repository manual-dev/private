import { getRequestHost, requests, setServer } from './context.ts'
import { actionHandler } from './handlers/action.ts'
import { staticHandler } from './handlers/static.ts'
import { viewHandler } from './handlers/view.tsx'
import { websocketHandler } from './handlers/websocket.ts'
import { getLanguage } from './i18n.ts'

import { StatusCodes } from 'http-status-codes'
import { views as defaultViews } from 'virtual:views'

import type { RequestContext } from './context.ts'
import type { ViewEntry } from './jsx.ts'
import type { Server } from 'bun'

export interface HttpServerOptions {
  staticDir?: string
  publicDir?: string
  routes?: RouteTable
  maxRequestBodySize?: number
  port?: number
  host?: string
}

export interface CreateRoutesOptions {
  views?: Record<string, ViewEntry>
}

export type RouteHandler = (request: Request) => Promise<Response>
export type RouteTable = Record<string, RouteHandler>

const cspHeader = Bun.env.CSP_HEADER_VALUE || "frame-ancestors 'self'"

function withCsp(response: Response): Response {
  if (!response.headers.has('Content-Security-Policy')) {
    response.headers.set('Content-Security-Policy', cspHeader)
  }

  return response
}

function forbidden(): Response {
  return withCsp(new Response('Forbidden', { status: StatusCodes.FORBIDDEN }))
}

function isAllowedRequest(request: Request): boolean {
  const site = request.headers.get('sec-fetch-site')
  const dest = request.headers.get('sec-fetch-dest')
  const allowCrossSiteFrame =
    request.method === 'GET' && (dest === 'document' || dest === 'iframe')

  if (site && site !== 'same-origin' && site !== 'none' && !allowCrossSiteFrame) {
    return false
  }

  const origin = request.headers.get('origin')

  return !origin || URL.parse(origin)?.host === getRequestHost(request)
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
        status: StatusCodes.METHOD_NOT_ALLOWED,
        headers: { Allow: method }
      })
    )
  }

  try {
    const language = getLanguage(request.headers.get('cookie') ?? '')
    const context: RequestContext = {
      request,
      params,
      statusCode: 0,
      headers: new Headers({ 'Content-Language': language.locale }),
      ...language
    }

    return withCsp(await requests.run(context, handler))
  } catch (error) {
    console.error(error)

    return withCsp(
      new Response('Internal server error', {
        status: StatusCodes.INTERNAL_SERVER_ERROR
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
      handler = (request) => runRequest(request, 'GET', () => viewHandler(view))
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
    : new Response('WebSocket upgrade failed', { status: StatusCodes.BAD_REQUEST })
}

export function startHttpServer({
  staticDir,
  publicDir,
  routes,
  maxRequestBodySize,
  port,
  host = '127.0.0.1'
}: HttpServerOptions = {}): Server<undefined> {
  const extraRoutes: RouteTable = {}

  for (const [pattern, handler] of Object.entries(routes ?? {})) {
    extraRoutes[pattern] = async (request) =>
      isAllowedRequest(request)
        ? withCsp(await handler(request))
        : forbidden()
  }

  const server = Bun.serve<undefined>({
    hostname: host,
    ...(port !== undefined ? { port } : {}),
    ...(maxRequestBodySize !== undefined ? { maxRequestBodySize } : {}),
    routes: {
      ...(staticDir ? { '/static/*': serveDir(staticDir, '/static/') } : {}),
      ...(publicDir ? { '/public/*': serveDir(publicDir, '/public/') } : {}),
      '/_ws': upgradeLiveSocket,
      ...extraRoutes,
      ...createRoutes()
    },
    fetch() {
      return withCsp(new Response('Not found', { status: StatusCodes.NOT_FOUND }))
    },
    websocket: websocketHandler
  })

  setServer(server)
  process.stdout.write(`Bun app is listening on http://${host}:${server.port}\n`)

  return server
}
