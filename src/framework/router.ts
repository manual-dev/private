import './plugins/public.ts'

import { actionHandler } from './action-handler.ts'
import { getAction, registerAction } from './actions.ts'
import { registerViewAssets } from './jsx.ts'
import {
  originalMediaHandler,
  uploadHandler
} from './media-handler.ts'
import { viewHandler } from './view-handler.ts'

import { existsSync } from 'node:fs'
import path from 'node:path'

import type {
  ActionFunction,
  CompiledRoute,
  MatchedRoute,
  ViewComponent
} from './types.ts'

interface ViewModule {
  default: ViewComponent
  route?: string
  [exportName: string]: unknown
}

const trailingSlashes = /\/+$/u

function removeTrailingSlashes(pathname: string): string {
  return pathname.replace(trailingSlashes, '') || '/'
}

const viewLoaders = import.meta.glob<ViewModule>(
  '../app/views/**/index.tsx'
)
const viewModules = Object.fromEntries(
  await Promise.all(
    Object.entries(viewLoaders).map(
      async ([file, load]) => [file, await load()] as const
    )
  )
)

const viewsDir = path.resolve(import.meta.dir, '../app/views')
const apiLoaders = import.meta.glob<Record<string, unknown>>(
  '../app/views/**/api.ts'
)
const apiModules = Object.fromEntries(
  await Promise.all(
    Object.entries(apiLoaders).map(
      async ([file, load]) => [file, await load()] as const
    )
  )
)

for (const [file, mod] of Object.entries(viewModules)) {
  const absFile = path.resolve(import.meta.dir, file)
  const viewDir = path.dirname(absFile)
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
  const absFile = path.resolve(import.meta.dir, file)
  const viewDir = path.dirname(absFile)
  const viewKey = file.replace('/api.ts', '/index.tsx')
  const viewRoute = viewModules[viewKey]?.route
  const scope =
    typeof viewRoute === 'string'
      ? viewRoute === '/'
        ? 'Home'
        : removeTrailingSlashes(viewRoute).slice(1)
      : path.basename(viewDir)

  for (const [name, value] of Object.entries(mod)) {
    if (typeof value === 'function') {
      registerAction(`${scope}/${name}`, value as ActionFunction)
    }
  }
}

const viewRoutes = Object.values(viewModules)
  .flatMap(({ route, default: View }) =>
    route ? [{ route, View }] : []
  )
  .sort(
    (left, right) =>
      Number(left.route === '/*') - Number(right.route === '/*')
  )

const routes: CompiledRoute[] = [
  {
    pattern: new URLPattern({ pathname: '/api', search: 'fn=:fn' }),
    definition: { method: 'POST', handler: actionHandler }
  },
  {
    pattern: new URLPattern({ pathname: '/api' }),
    definition: { method: 'POST', handler: actionHandler }
  },
  {
    pattern: new URLPattern({ pathname: '/upload' }),
    definition: { method: 'POST', handler: uploadHandler }
  },
  {
    pattern: new URLPattern({ pathname: '/media/:id/original' }),
    definition: { method: 'GET', handler: originalMediaHandler }
  },
  ...viewRoutes.map(({ route, View }) => ({
    pattern: new URLPattern({
      pathname: removeTrailingSlashes(route)
    }),
    definition: { method: 'GET' as const, handler: viewHandler, View }
  }))
]

export function getRoute(
  requestUrl: string
): MatchedRoute | undefined {
  const url = new URL(requestUrl, 'http://localhost')

  url.pathname = removeTrailingSlashes(url.pathname)

  for (const { pattern, definition } of routes) {
    const match = pattern.exec(url)

    if (match) {
      const params = {
        ...match.pathname.groups,
        ...match.search.groups
      }

      return {
        ...definition,
        ...(params.fn ? { action: getAction(params.fn) } : {}),
        params
      }
    }
  }

  return undefined
}
