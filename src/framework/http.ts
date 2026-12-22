import { actionHandler } from './action-handler.ts'
import { getContext, getRequestHost, requests, setServer } from './context.ts'
import { getLanguage, locales } from './i18n.ts'
import { renderToString } from './jsx.ts'
import { originalMediaHandler, uploadHandler } from './media-handler.ts'
import { MAX_UPLOAD_BYTES, VARIANTS_DIR } from './media.ts'

import { StatusCodes } from 'http-status-codes'
import {
  Document as defaultDocument,
  routes as defaultRoutes
} from 'virtual:routes'

import type {
  DocumentComponent,
  HttpServerOptions,
  RequestContext,
  ViewComponent
} from './types.ts'
import type { Server } from 'bun'

const cspHeader = Bun.env.CSP_HEADER_VALUE || "frame-ancestors 'self'"
const bootId = crypto.randomUUID()

function withCsp(response: Response): Response {
  if (!response.headers.has('Content-Security-Policy')) {
    response.headers.set('Content-Security-Policy', cspHeader)
  }

  return response
}

function createRenderer(
  Document: DocumentComponent
): (View: ViewComponent) => Response {
  const rootCss = Document.__assets?.stylesheet
  const headTags = `${rootCss ? `<link rel="stylesheet" href="${rootCss}">` : ''}<script type="module" src="/static/client.js"></script>`

  return (View: ViewComponent): Response => {
    const context = getContext()
    const assets = View.__assets

    context.stylesheets = new Set(assets?.stylesheet ? [assets.stylesheet] : [])
    context.scripts = new Set(assets?.browserScript ? [assets.browserScript] : [])

    const rendered = renderToString(
      Document({ children: View(), locale: context.locale, locales })
    )

    if (rootCss) {
      context.stylesheets.delete(rootCss)
    }

    const mainTags = [
      ...[...context.stylesheets].map((href) => `<link rel="stylesheet" href="${href}">`),
      ...[...context.scripts].map((src) => `<script type="module" src="${src}"></script>`)
    ].join('')

    context.headers.set('Vary', 'Cookie')
    context.headers.set('Content-Type', 'text/html; charset=utf-8')

    return new Response(
      rendered
        .replace('</head>', `${headTags}</head>`)
        .replace('</main>', `${mainTags}</main>`),
      { status: context.statusCode || StatusCodes.OK, headers: context.headers }
    )
  }
}

export async function runRequest(
  request: Request,
  method: 'GET' | 'POST',
  handler: () => Response | Promise<Response>,
  params: Record<string, string | undefined> = {}
): Promise<Response> {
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

export function createRoutes(
  {
    Document = defaultDocument,
    routes: views = defaultRoutes
  }: {
    Document?: DocumentComponent
    routes?: Record<string, ViewComponent>
  } = {}
): Record<string, (request: Request) => Promise<Response>> {
  const render = createRenderer(Document)
  const handlers = new Map<ViewComponent, (request: Request) => Promise<Response>>()
  const table: Record<string, (request: Request) => Promise<Response>> = {
    '/api': (request) => runRequest(request, 'POST', actionHandler),
    '/upload': (request) => runRequest(request, 'POST', uploadHandler),
    '/media/:id/original': (request) =>
      runRequest(
        request,
        'GET',
        originalMediaHandler,
        (request as Request & { params?: Record<string, string> }).params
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
  const origin = request.headers.get('origin')
  const originHost = origin ? URL.parse(origin)?.host : undefined

  if (!originHost || originHost !== getRequestHost(request)) {
    return new Response('Forbidden', { status: StatusCodes.FORBIDDEN })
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
      ...(staticDir ? { '/static/*': { dir: staticDir } } : {}),
      ...(publicDir ? { '/public/*': { dir: publicDir } } : {}),
      '/media/variants/*': { dir: VARIANTS_DIR },
      '/_ws': upgradeLiveSocket,
      ...createRoutes()
    },
    fetch() {
      return withCsp(new Response('Not found', { status: StatusCodes.NOT_FOUND }))
    },
    websocket: {
      maxPayloadLength: 8192,
      open(webSocket) {
        webSocket.send(`__boot:${bootId}`)
      },
      message(webSocket, data) {
        if (typeof data !== 'string') {
          webSocket.close(1003)

          return
        }

        const next = new Set(data.split(' ').filter(Boolean))

        for (const topic of webSocket.subscriptions) {
          if (!next.has(topic)) {
            webSocket.unsubscribe(topic)
          }
        }

        for (const topic of next) {
          if (!webSocket.isSubscribed(topic)) {
            webSocket.subscribe(topic)
          }
        }
      }
    }
  })

  setServer(server)
  process.stdout.write(`Bun app is listening on http://${host}:${server.port}\n`)

  return server
}
