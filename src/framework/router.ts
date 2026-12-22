import { actionHandler } from './action-handler.ts'
import {
  originalMediaHandler,
  uploadHandler
} from './media-handler.ts'
import { createViewRenderer } from './view-handler.ts'

import {
  Document as defaultDocument,
  routes as defaultRoutes
} from 'virtual:routes'

import type { DocumentComponent, ViewComponent } from './types.ts'

export type RunRequest = (
  request: Request,
  method: 'GET' | 'POST',
  handler: () => Response | Promise<Response>,
  params?: Record<string, string | undefined>
) => Promise<Response>

export interface RouteManifest {
  Document: DocumentComponent
  routes: Record<string, ViewComponent>
}

export function createRoutes(
  runRequest: RunRequest,
  {
    Document = defaultDocument,
    routes: views = defaultRoutes
  }: Partial<RouteManifest> = {}
): Record<string, (request: Request) => Promise<Response>> {
  const render = createViewRenderer(Document)
  const handlers = new Map<
    ViewComponent,
    (request: Request) => Promise<Response>
  >()
  const table: Record<
    string,
    (request: Request) => Promise<Response>
  > = {
    '/api': (request) => runRequest(request, 'POST', actionHandler),
    '/upload': (request) =>
      runRequest(request, 'POST', uploadHandler),
    '/media/:id/original': (request) =>
      runRequest(
        request,
        'GET',
        originalMediaHandler,
        (request as Request & { params?: Record<string, string> })
          .params
      )
  }

  for (const [route, View] of Object.entries(views)) {
    let handler = handlers.get(View)

    if (!handler) {
      handler = (request: Request) =>
        runRequest(request, 'GET', () => render(View))
      handlers.set(View, handler)
    }

    table[route] = handler
  }

  return table
}
