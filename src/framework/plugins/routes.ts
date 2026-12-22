import { readViewRoute } from './shared.ts'

import path from 'node:path'

const virtualRoutesPattern = /^virtual:routes$/
const anyPathPattern = /.*/
const defaultViewsDir = path.resolve(import.meta.dir, '../../app/views')

function routeKeys(route: string): string[] {
  return route !== '/' && route !== '/*' && !route.endsWith('/')
    ? [route, `${route}/`]
    : [route]
}

export async function buildRoutesModule(viewsDir = defaultViewsDir): Promise<string> {
  const root = path.resolve(viewsDir)
  const files = [...new Bun.Glob('**/index.tsx').scanSync(root)].sort()
  const imports = [`import Document from ${JSON.stringify(path.join(root, '@Root/index.tsx'))}`]
  const entries: string[] = []
  const seen = new Map<string, string>()
  let count = 0

  for (const rel of files) {
    const file = path.join(root, rel)
    const route = await readViewRoute(file)

    if (!route) {
      continue
    }

    const alias = `V${count++}`

    imports.push(`import ${alias} from ${JSON.stringify(file)}`)

    for (const key of routeKeys(route)) {
      const existing = seen.get(key)

      if (existing) {
        throw new Error(`Duplicate route "${key}" in ${existing} and ${file}.`)
      }

      seen.set(key, file)
      entries.push(`  ${JSON.stringify(key)}: ${alias}`)
    }
  }

  return `${imports.join('\n')}\n\nexport { Document }\nexport const routes = {\n${entries.join(',\n')}\n}\n`
}

export const routesPlugin: Bun.BunPlugin = {
  name: 'routes',
  setup(build) {
    build.onResolve({ filter: virtualRoutesPattern }, () => ({
      path: 'virtual:routes',
      namespace: 'virtual-routes'
    }))

    build.onLoad({ filter: anyPathPattern, namespace: 'virtual-routes' }, async () => ({
      contents: await buildRoutesModule(defaultViewsDir),
      loader: 'js'
    }))
  }
}
