import { extractRoute, resolveActionScope } from './view-scope.ts'
import { scanFiles } from './watch.ts'

import path from 'node:path'

const apiFilePattern = /[\\/]api\.ts$/
const virtualActionsPattern = /^virtual:actions$/
const anyPathPattern = /.*/
const defaultViewsDir = path.resolve(import.meta.dir, '../../app/views')
const tsTranspiler = new Bun.Transpiler({ loader: 'ts' })

export interface ActionsPluginOptions {
  viewsDir?: string
}

export interface DiscoveredActionFile {
  file: string
  scope: string
  exports: string[]
}

export function scanActionExports(source: string): string[] {
  return tsTranspiler
    .scan(source)
    .exports.filter((name) => name !== 'default')
}

export async function readSiblingRoute(
  viewDir: string
): Promise<string | undefined> {
  const indexFile = Bun.file(path.join(viewDir, 'index.tsx'))

  if (!(await indexFile.exists())) {
    return undefined
  }

  return extractRoute(await indexFile.text())
}

export function attachActionUrls(
  source: string,
  scope: string
): string {
  const actionNames = scanActionExports(source)

  if (!actionNames.length) {
    return source
  }

  return [
    source,
    '',
    ...actionNames.map(
      (name) =>
        `if (typeof ${name} === 'function') { ${name}.__actionUrl = ${JSON.stringify(`/api?fn=${scope}/${name}`)} }`
    ),
    ''
  ].join('\n')
}

export async function discoverActions(
  viewsDir: string
): Promise<DiscoveredActionFile[]> {
  const resolvedViewsDir = path.resolve(viewsDir)
  const files = scanFiles(resolvedViewsDir, '**/api.ts')

  const discovered = await Promise.all(
    files.map(async (relativeFile) => {
      const file = path.join(resolvedViewsDir, relativeFile)
      const viewDir = path.dirname(file)
      const [source, route] = await Promise.all([
        Bun.file(file).text(),
        readSiblingRoute(viewDir)
      ])

      return {
        file,
        scope: resolveActionScope(path.basename(viewDir), route),
        exports: scanActionExports(source)
      }
    })
  )

  return discovered.filter((entry) => entry.exports.length > 0)
}

export function generateActionsModule(
  discovered: DiscoveredActionFile[]
): string {
  const imports: string[] = []
  const entries: string[] = []
  const seen = new Map<string, string>()
  let index = 0

  for (const { file, scope, exports } of discovered) {
    const bindings = exports.map((name) => {
      const id = `${scope}/${name}`
      const existing = seen.get(id)

      if (existing) {
        throw new Error(
          `Duplicate action "${id}" exported by ${existing} and ${file}.`
        )
      }

      seen.set(id, file)

      const alias = `a${index++}`

      entries.push(`  ${JSON.stringify(id)}: ${alias}`)

      return `${name} as ${alias}`
    })

    imports.push(
      `import { ${bindings.join(', ')} } from ${JSON.stringify(file)}`
    )
  }

  return [
    ...imports,
    '',
    'export default {',
    entries.join(',\n'),
    '}',
    ''
  ].join('\n')
}

export function createActionsPlugin({
  viewsDir = defaultViewsDir
}: ActionsPluginOptions = {}): Bun.BunPlugin {
  const resolvedViewsDir = path.resolve(viewsDir)

  return {
    name: 'actions',
    setup(build) {
      build.onResolve({ filter: virtualActionsPattern }, () => ({
        path: 'virtual:actions',
        namespace: 'virtual-actions'
      }))

      build.onLoad(
        { filter: anyPathPattern, namespace: 'virtual-actions' },
        async () => {
          const discovered = await discoverActions(resolvedViewsDir)

          return {
            contents: generateActionsModule(discovered),
            loader: 'js'
          }
        }
      )

      build.onLoad({ filter: apiFilePattern }, async (args) => {
        const viewDir = path.dirname(args.path)
        const rel = path
          .relative(resolvedViewsDir, viewDir)
          .replaceAll('\\', '/')

        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
          return undefined
        }

        const [source, route] = await Promise.all([
          Bun.file(args.path).text(),
          readSiblingRoute(viewDir)
        ])
        const scope = resolveActionScope(path.basename(viewDir), route)

        return {
          contents: attachActionUrls(source, scope),
          loader: 'ts'
        }
      })
    }
  }
}

export const actionsPlugin = createActionsPlugin()
