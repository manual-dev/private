import { readViewRoute, relativeViewDir } from './shared.ts'

import path from 'node:path'

const apiFilePattern = /[\\/]api\.ts$/
const virtualActionsPattern = /^virtual:actions$/
const anyPathPattern = /.*/
const trailingSlashes = /\/+$/u
const defaultViewsDir = path.resolve(
  import.meta.dir,
  '../../app/views'
)
const transpiler = new Bun.Transpiler({ loader: 'ts' })

function scopeFor(viewDir: string, route?: string): string {
  if (!route) {
    return path.basename(viewDir)
  }

  return route === '/'
    ? 'Home'
    : route.replace(trailingSlashes, '').slice(1)
}

function actionNames(source: string): string[] {
  return transpiler
    .scan(source)
    .exports.filter((name) => name !== 'default')
}

export function attachActionUrls(
  source: string,
  scope: string
): string {
  const names = actionNames(source)

  if (!names.length) {
    return source
  }

  const lines = names.map(
    (name) =>
      `if (typeof ${name} === 'function') { ${name}.__actionUrl = ${JSON.stringify(`/api?fn=${scope}/${name}`)} }`
  )

  return `${source}\n\n${lines.join('\n')}\n`
}

export async function buildActionsModule(
  viewsDir = defaultViewsDir
): Promise<string> {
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
      readViewRoute(path.join(dir, 'index.tsx'))
    ])
    const names = actionNames(source)

    if (!names.length) {
      continue
    }

    const scope = scopeFor(dir, route)
    const bindings = names.map((name) => {
      const id = `${scope}/${name}`
      const existing = seen.get(id)

      if (existing) {
        throw new Error(
          `Duplicate action "${id}" in ${existing} and ${file}.`
        )
      }

      seen.set(id, file)

      const alias = `a${count++}`

      entries.push(`  ${JSON.stringify(id)}: ${alias}`)

      return `${name} as ${alias}`
    })

    imports.push(
      `import { ${bindings.join(', ')} } from ${JSON.stringify(file)}`
    )
  }

  return `${imports.join('\n')}\n\nexport default {\n${entries.join(',\n')}\n}\n`
}

export const actionsPlugin: Bun.BunPlugin = {
  name: 'actions',
  setup(build) {
    build.onResolve({ filter: virtualActionsPattern }, () => ({
      path: 'virtual:actions',
      namespace: 'virtual-actions'
    }))

    build.onLoad(
      { filter: anyPathPattern, namespace: 'virtual-actions' },
      async () => ({
        contents: await buildActionsModule(defaultViewsDir),
        loader: 'js'
      })
    )

    build.onLoad(
      { filter: apiFilePattern },
      async ({ path: file }) => {
        const dir = path.dirname(file)

        if (!relativeViewDir(defaultViewsDir, dir)) {
          return undefined
        }

        const [source, route] = await Promise.all([
          Bun.file(file).text(),
          readViewRoute(path.join(dir, 'index.tsx'))
        ])

        return {
          contents: attachActionUrls(source, scopeFor(dir, route)),
          loader: 'ts'
        }
      }
    )
  }
}
