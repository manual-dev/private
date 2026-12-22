import { extractRoute } from './view-scope.ts'
import { scanFiles } from './watch.ts'

import path from 'node:path'

const virtualRoutesPattern = /^virtual:routes$/
const anyPathPattern = /.*/
const defaultViewsDir = path.resolve(import.meta.dir, '../../app/views')

export interface RoutesPluginOptions {
  viewsDir?: string
}

export interface DiscoveredRoutes {
  rootFile: string
  viewRoutes: { route: string; file: string }[]
}

function expandRouteKeys(route: string): string[] {
  if (route !== '/' && route !== '/*' && !route.endsWith('/')) {
    return [route, `${route}/`]
  }

  return [route]
}

export async function discoverRoutes(
  viewsDir: string
): Promise<DiscoveredRoutes> {
  const resolvedViewsDir = path.resolve(viewsDir)
  const indexFiles = scanFiles(resolvedViewsDir, '**/index.tsx')
  const rootFile = path.join(resolvedViewsDir, '@Root/index.tsx')
  const viewRoutes: { route: string; file: string }[] = []
  const seen = new Map<string, string>()

  const entries = await Promise.all(
    indexFiles.map(async (relativeFile) => {
      const file = path.join(resolvedViewsDir, relativeFile)
      const route = extractRoute(await Bun.file(file).text())

      return route ? { route, file } : undefined
    })
  )

  for (const entry of entries) {
    if (!entry) {
      continue
    }

    for (const key of expandRouteKeys(entry.route)) {
      const existing = seen.get(key)

      if (existing) {
        throw new Error(
          `Duplicate route "${key}" exported by ${existing} and ${entry.file}.`
        )
      }

      seen.set(key, entry.file)
    }

    viewRoutes.push(entry)
  }

  return { rootFile, viewRoutes }
}

export function generateRoutesModule(
  discovered: DiscoveredRoutes
): string {
  const imports = [
    `import Document from ${JSON.stringify(discovered.rootFile)}`,
    ...discovered.viewRoutes.map(
      ({ file }, index) =>
        `import View${index} from ${JSON.stringify(file)}`
    )
  ]
  const routeEntries = discovered.viewRoutes.flatMap(
    ({ route }, index) =>
      expandRouteKeys(route).map(
        (key) => `  ${JSON.stringify(key)}: View${index}`
      )
  )

  return [
    ...imports,
    '',
    'export { Document }',
    'export const routes = {',
    routeEntries.join(',\n'),
    '}',
    ''
  ].join('\n')
}

export function createRoutesPlugin({
  viewsDir = defaultViewsDir
}: RoutesPluginOptions = {}): Bun.BunPlugin {
  return {
    name: 'routes',
    setup(build) {
      build.onResolve({ filter: virtualRoutesPattern }, () => ({
        path: 'virtual:routes',
        namespace: 'virtual-routes'
      }))

      build.onLoad(
        { filter: anyPathPattern, namespace: 'virtual-routes' },
        async () => {
          const discovered = await discoverRoutes(viewsDir)

          return {
            contents: generateRoutesModule(discovered),
            loader: 'js'
          }
        }
      )
    }
  }
}

export const routesPlugin = createRoutesPlugin()
