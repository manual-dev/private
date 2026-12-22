import { actionHandler } from './action-handler.ts'
import {
  originalMediaHandler,
  uploadHandler
} from './media-handler.ts'
import { renderView } from './view-handler.ts'

import {
  Document as defaultDocument,
  viewRoutes as defaultViewRoutes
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
  viewRoutes: { route: string; View: ViewComponent }[]
}

function createViewRoute(
  runRequest: RunRequest,
  Document: DocumentComponent,
  View: ViewComponent
): (request: Request) => Promise<Response> {
  return (request: Request) =>
    runRequest(request, 'GET', () => renderView(Document, View))
}

export function createRoutes(
  runRequest: RunRequest,
  {
    Document = defaultDocument,
    viewRoutes = defaultViewRoutes
  }: Partial<RouteManifest> = {}
): Record<string, (request: Request) => Promise<Response>> {
  const routes: Record<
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

  for (const { route, View } of viewRoutes) {
    const handler = createViewRoute(runRequest, Document, View)

    routes[route] = handler

    if (route !== '/' && route !== '/*' && !route.endsWith('/')) {
      routes[`${route}/`] = handler
    }
  }

  return routes
}
