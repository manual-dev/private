import { getRequestHost, requests, setServer } from './context.ts'
import { actionHandler } from './handlers/action.ts'
import { originalMediaHandler, uploadHandler } from './handlers/media.ts'
import { staticHandler } from './handlers/static.ts'
import { createViewHandler } from './handlers/view.ts'
import { websocketHandler } from './handlers/websocket.ts'
import { getLanguage } from './i18n.ts'
import { MAX_UPLOAD_BYTES, VARIANTS_DIR } from './media.ts'

import { StatusCodes } from 'http-status-codes'
import {
  Document as defaultDocument,
  routes as defaultRoutes
} from 'virtual:routes'

import type { RequestContext } from './context.ts'
import type { DocumentComponent, ViewComponent } from './jsx.ts'
import type { Server } from 'bun'

export interface HttpServerOptions {
  staticDir?: string
  publicDir?: string
  port?: number
  host?: string
}

export interface CreateRoutesOptions {
  Document?: DocumentComponent
  routes?: Record<string, ViewComponent>
}

interface RouteRequest extends Request {
  params?: Record<string, string>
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
  Document = defaultDocument,
  routes: views = defaultRoutes
}: CreateRoutesOptions = {}): RouteTable {
  const render = createViewHandler(Document)
  const handlers = new Map<ViewComponent, RouteHandler>()
  const table: RouteTable = {
    '/api': (request) => runRequest(request, 'POST', actionHandler),
    '/upload': (request) => runRequest(request, 'POST', uploadHandler),
    '/media/:id/original': (request) =>
      runRequest(
        request,
        'GET',
        originalMediaHandler,
        (request as RouteRequest).params
      )
  }

  for (const [route, View] of Object.entries(views)) {
    let handler = handlers.get(View)

    if (!handler) {
      handler = (request) => runRequest(request, 'GET', () => render(View))
      handlers.set(View, handler)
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
  port,
  host = '127.0.0.1'
}: HttpServerOptions = {}): Server<undefined> {
  const server = Bun.serve<undefined>({
    hostname: host,
    ...(port !== undefined ? { port } : {}),
    maxRequestBodySize: MAX_UPLOAD_BYTES * 10 + 65_536,
    routes: {
      ...(staticDir ? { '/static/*': serveDir(staticDir, '/static/') } : {}),
      ...(publicDir ? { '/public/*': serveDir(publicDir, '/public/') } : {}),
      '/media/variants/*': serveDir(VARIANTS_DIR, '/media/variants/'),
      '/_ws': upgradeLiveSocket,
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
