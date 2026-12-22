import { actionHandler } from './action-handler.ts'
import { getAction, registerAction } from './actions.ts'
import {
  originalMediaHandler,
  uploadHandler
} from './media-handler.ts'
import { viewHandler } from './view-handler.ts'
import { viewModules } from './view-modules.ts'

import path from 'node:path'

import type {
  ActionFunction,
  CompiledRoute,
  MatchedRoute
} from './types.ts'

const trailingSlashes = /\/+$/u

function removeTrailingSlashes(pathname: string): string {
  return pathname.replace(trailingSlashes, '') || '/'
}

for (const [file, mod] of Object.entries(viewModules)) {
  const scope =
    typeof mod.route === 'string'
      ? mod.route === '/'
        ? 'Home'
        : removeTrailingSlashes(mod.route).slice(1)
      : path.basename(path.dirname(file))

  for (const [name, value] of Object.entries(mod)) {
    if (name !== 'default' && typeof value === 'function') {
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
    definition: { handler: actionHandler }
  },
  {
    pattern: new URLPattern({ pathname: '/api' }),
    definition: { handler: actionHandler }
  },
  {
    pattern: new URLPattern({ pathname: '/upload' }),
    definition: { handler: uploadHandler }
  },
  {
    pattern: new URLPattern({ pathname: '/media/:id/original' }),
    definition: { handler: originalMediaHandler }
  },
  ...viewRoutes.map(({ route, View }) => ({
    pattern: new URLPattern({
      pathname: removeTrailingSlashes(route)
    }),
    definition: { handler: viewHandler, View }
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
