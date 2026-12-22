import path from 'node:path'

const apiFilePattern = /[\\/]api\.ts$/
const virtualActionsPattern = /^virtual:actions$/
const anyPathPattern = /.*/
const routePattern = /^export\s+const\s+route\s*=\s*(['"`])([^'"`]+)\1/m
const trailingSlashes = /\/+$/u
const defaultViewsDir = path.resolve(import.meta.dir, '../../app/views')
const transpiler = new Bun.Transpiler({ loader: 'ts' })

function scopeFor(viewDir: string, route?: string): string {
  if (!route) {
    return path.basename(viewDir)
  }

  return route === '/' ? 'Home' : route.replace(trailingSlashes, '').slice(1)
}

async function siblingRoute(viewDir: string): Promise<string | undefined> {
  const index = Bun.file(path.join(viewDir, 'index.tsx'))

  return (await index.exists()) ? routePattern.exec(await index.text())?.[2] : undefined
}

export function attachActionUrls(source: string, scope: string): string {
  const names = transpiler.scan(source).exports.filter((n) => n !== 'default')

  if (!names.length) {
    return source
  }

  const lines = names.map(
    (name) =>
      `if (typeof ${name} === 'function') { ${name}.__actionUrl = ${JSON.stringify(`/api?fn=${scope}/${name}`)} }`
  )

  return `${source}\n\n${lines.join('\n')}\n`
}

export async function buildActionsModule(viewsDir = defaultViewsDir): Promise<string> {
  const root = path.resolve(viewsDir)
  const files = [...new Bun.Glob('**/api.ts').scanSync(root)].sort()
  const imports: string[] = []
  const entries: string[] = []
  const seen = new Map<string, string>()
  let count = 0

  for (const rel of files) {
    const file = path.join(root, rel)
    const dir = path.dirname(file)
    const [source, route] = await Promise.all([
      Bun.file(file).text(),
      siblingRoute(dir)
    ])
    const names = transpiler.scan(source).exports.filter((n) => n !== 'default')

    if (!names.length) {
      continue
    }

    const scope = scopeFor(dir, route)
    const bindings = names.map((name) => {
      const id = `${scope}/${name}`
      const existing = seen.get(id)

      if (existing) {
        throw new Error(`Duplicate action "${id}" in ${existing} and ${file}.`)
      }

      seen.set(id, file)

      const alias = `a${count++}`

      entries.push(`  ${JSON.stringify(id)}: ${alias}`)

      return `${name} as ${alias}`
    })

    imports.push(`import { ${bindings.join(', ')} } from ${JSON.stringify(file)}`)
  }

  return `${imports.join('\n')}\n\nexport default {\n${entries.join(',\n')}\n}\n`
}

export function createActionsPlugin(viewsDir = defaultViewsDir): Bun.BunPlugin {
  const root = path.resolve(viewsDir)

  return {
    name: 'actions',
    setup(build) {
      build.onResolve({ filter: virtualActionsPattern }, () => ({
        path: 'virtual:actions',
        namespace: 'virtual-actions'
      }))

      build.onLoad({ filter: anyPathPattern, namespace: 'virtual-actions' }, async () => ({
        contents: await buildActionsModule(root),
        loader: 'js'
      }))

      build.onLoad({ filter: apiFilePattern }, async ({ path: file }) => {
        const dir = path.dirname(file)
        const rel = path.relative(root, dir).replaceAll('\\', '/')

        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
          return undefined
        }

        const [source, route] = await Promise.all([
          Bun.file(file).text(),
          siblingRoute(dir)
        ])

        return {
          contents: attachActionUrls(source, scopeFor(dir, route)),
          loader: 'ts'
        }
      })
    }
  }
}

export const actionsPlugin = createActionsPlugin()
