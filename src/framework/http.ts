import { requests, setServer } from './context.ts'
import { closeDatabase, openDatabase } from './database.ts'
import { getLanguage } from './i18n.ts'
import { MAX_UPLOAD_BYTES, VARIANTS_DIR } from './media.ts'
import { getRoute } from './router.ts'

import { StatusCodes } from 'http-status-codes'

import type { HttpServerOptions, RequestContext } from './types.ts'
import type { Server } from 'bun'

export { closeDatabase, openDatabase }
export { getRoute }
export { getContext, publish, requests } from './context.ts'

const cspHeader = Bun.env.CSP_HEADER_VALUE || "frame-ancestors 'self'"

function withCsp(response: Response): Response {
  if (!response.headers.has('Content-Security-Policy')) {
    response.headers.set('Content-Security-Policy', cspHeader)
  }

  return response
}

export async function handleRequest(
  request: Request
): Promise<Response> {
  try {
    const url = new URL(request.url)

    const route = getRoute(`${url.pathname}${url.search}`)
    const language = getLanguage(request.headers.get('cookie') ?? '')

    if (!route) {
      throw new Error(`No request handler for ${request.url}`)
    }

    if (request.method !== route.method) {
      return withCsp(
        new Response('Method not allowed', {
          status: StatusCodes.METHOD_NOT_ALLOWED,
          headers: { Allow: route.method }
        })
      )
    }

    const headers = new Headers({
      'Content-Language': language.locale
    })
    const context: RequestContext = {
      request,
      statusCode: 0,
      headers,
      ...language,
      ...route
    }

    context.response = context

    return withCsp(
      await requests.run(context, () => route.handler())
    )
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
  const host =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    request.headers.get('host')

  if (!originHost || originHost !== host) {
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

const bootId = crypto.randomUUID()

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
      '/media/variants/*': { dir: VARIANTS_DIR }
    },
    fetch(request, bunServer) {
      if (
        request.headers.get('upgrade')?.toLowerCase() === 'websocket'
      ) {
        return upgradeLiveSocket(request, bunServer)
      }

      return handleRequest(request)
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
