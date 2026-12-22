import './plugins/public.ts'
import './plugins/messages.ts'

import { actionHandler } from './action-handler.ts'
import { registerAction } from './actions.ts'
import { registerViewAssets } from './jsx.ts'
import {
  originalMediaHandler,
  uploadHandler
} from './media-handler.ts'
import { renderView } from './view-handler.ts'

import { existsSync } from 'node:fs'
import path from 'node:path'

import type {
  ActionFunction,
  DocumentComponent,
  ViewComponent
} from './types.ts'

interface ViewModule {
  default: ViewComponent
  route?: string
  [exportName: string]: unknown
}

export type RunRequest = (
  request: Request,
  method: 'GET' | 'POST',
  handler: () => Response | Promise<Response>,
  params?: Record<string, string | undefined>
) => Promise<Response>

async function loadModules<T>(
  loaders: Record<string, () => Promise<T>>
): Promise<Record<string, T>> {
  return Object.fromEntries(
    await Promise.all(
      Object.entries(loaders).map(
        async ([file, load]) => [file, await load()] as const
      )
    )
  )
}

function resolveScope(
  viewRoute: unknown,
  viewDir: string
): string {
  if (typeof viewRoute !== 'string') {
    return path.basename(viewDir)
  }

  if (viewRoute === '/') {
    return 'Home'
  }

  return viewRoute.replace(trailingSlashes, '').slice(1)
}

const trailingSlashes = /\/+$/u
const viewsDir = path.resolve(import.meta.dir, '../app/views')

const [viewModules, apiModules] = await Promise.all([
  loadModules(
    import.meta.glob<ViewModule>('../app/views/**/index.tsx')
  ),
  loadModules(
    import.meta.glob<Record<string, unknown>>(
      '../app/views/**/api.ts'
    )
  )
])

for (const [file, mod] of Object.entries(viewModules)) {
  const viewDir = path.dirname(path.resolve(import.meta.dir, file))
  const relDir = path
    .relative(viewsDir, viewDir)
    .replaceAll('\\', '/')
  const stylesheet = existsSync(path.join(viewDir, 'style.css'))
    ? `/static/${relDir}/style.css`
    : undefined
  const browserScript = existsSync(path.join(viewDir, 'browser.ts'))
    ? `/static/${relDir}/browser.js`
    : undefined

  if (stylesheet || browserScript) {
    registerViewAssets(mod.default, { stylesheet, browserScript })
  }
}

for (const [file, mod] of Object.entries(apiModules)) {
  const viewDir = path.dirname(path.resolve(import.meta.dir, file))
  const viewRoute =
    viewModules[file.replace('/api.ts', '/index.tsx')]?.route
  const scope = resolveScope(viewRoute, viewDir)

  for (const [name, value] of Object.entries(mod)) {
    if (typeof value === 'function') {
      registerAction(`${scope}/${name}`, value as ActionFunction)
    }
  }
}

const Document = viewModules['../app/views/@Root/index.tsx']
  .default as unknown as DocumentComponent

function createViewRoute(
  runRequest: RunRequest,
  View: ViewComponent
): (request: Request) => Promise<Response> {
  return (request: Request) =>
    runRequest(request, 'GET', () => renderView(Document, View))
}

export function createRoutes(
  runRequest: RunRequest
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

  for (const { route, default: View } of Object.values(viewModules)) {
    if (!route) {
      continue
    }

    const handler = createViewRoute(runRequest, View)

    routes[route] = handler

    if (route !== '/' && route !== '/*' && !route.endsWith('/')) {
      routes[`${route}/`] = handler
    }
  }

  return routes
}
