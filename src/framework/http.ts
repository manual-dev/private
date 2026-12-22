import { getRequestHost, requests, setServer } from './context.ts'
import { getLanguage } from './i18n.ts'
import { MAX_UPLOAD_BYTES, VARIANTS_DIR } from './media.ts'
import { createRoutes } from './router.ts'

import { StatusCodes } from 'http-status-codes'

import type { HttpServerOptions, RequestContext } from './types.ts'
import type { Server } from 'bun'

const cspHeader = Bun.env.CSP_HEADER_VALUE || "frame-ancestors 'self'"
const bootId = crypto.randomUUID()

function withCsp(response: Response): Response {
  if (!response.headers.has('Content-Security-Policy')) {
    response.headers.set('Content-Security-Policy', cspHeader)
  }

  return response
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

function upgradeLiveSocket(
  request: Request,
  server: Server<undefined>
): Response | undefined {
  const origin = request.headers.get('origin')
  const originHost = origin ? URL.parse(origin)?.host : undefined

  if (!originHost || originHost !== getRequestHost(request)) {
    return new Response('Forbidden', {
      status: StatusCodes.FORBIDDEN
    })
  }

  if (server.upgrade(request)) {
    return
  }

  return new Response('WebSocket upgrade failed', {
    status: StatusCodes.BAD_REQUEST
  })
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
      '/_ws': (request, bunServer) =>
        upgradeLiveSocket(request, bunServer),
      ...createRoutes(runRequest)
    },
    fetch() {
      return withCsp(
        new Response('Not found', { status: StatusCodes.NOT_FOUND })
      )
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

  process.stdout.write(
    `Bun app is listening on http://${host}:${server.port}\n`
  )

  return server
}
