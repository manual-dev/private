import { readViewRoute, relativeViewDir } from './shared.ts'

import path from 'node:path'

const virtualViewsPattern = /^virtual:views$/
const anyPathPattern = /.*/
const defaultViewsDir = path.resolve(import.meta.dir, '../../app/views')
const tsxTranspiler = new Bun.Transpiler({ loader: 'tsx' })
const tsTranspiler = new Bun.Transpiler({ loader: 'ts' })
const localExtensions = ['', '.tsx', '.ts', '/index.tsx', '/index.ts']

function routeKeys(route: string): string[] {
  return route !== '/' && route !== '/*' && !route.endsWith('/')
    ? [route, `${route}/`]
    : [route]
}

async function resolveLocalImport(
  fromFile: string,
  specifier: string,
  root: string
): Promise<string | undefined> {
  if (!specifier.startsWith('.')) {
    return undefined
  }

  const base = path.resolve(path.dirname(fromFile), specifier)

  for (const ext of localExtensions) {
    const candidate = `${base}${ext}`

    if (relativeViewDir(root, path.dirname(candidate)) && await Bun.file(candidate).exists()) {
      return candidate
    }
  }

  return undefined
}

async function collectViewAssets(
  entryFile: string,
  root: string,
  excludeStylesheets: ReadonlySet<string> = new Set()
): Promise<{ stylesheets: string[]; scripts: string[] }> {
  const stylesheets = new Set<string>()
  const scripts = new Set<string>()
  const visited = new Set<string>()
  const queue = [entryFile]

  while (queue.length) {
    const file = queue.shift()!

    if (visited.has(file)) {
      continue
    }

    visited.add(file)

    const dir = path.dirname(file)
    const rel = relativeViewDir(root, dir)

    if (!rel) {
      continue
    }

    const [hasCss, hasJs, source] = await Promise.all([
      Bun.file(path.join(dir, 'style.css')).exists(),
      Bun.file(path.join(dir, 'browser.ts')).exists(),
      Bun.file(file).text()
    ])

    if (hasCss) {
      const href = `/static/${rel}/style.css`

      if (!excludeStylesheets.has(href)) {
        stylesheets.add(href)
      }
    }

    if (hasJs) {
      scripts.add(`/static/${rel}/browser.js`)
    }

    const scanner = file.endsWith('.tsx') ? tsxTranspiler : tsTranspiler

    for (const entry of scanner.scanImports(source)) {
      if (entry.kind !== 'import-statement') {
        continue
      }

      const next = await resolveLocalImport(file, entry.path, root)

      if (next && !visited.has(next)) {
        queue.push(next)
      }
    }
  }

  return { stylesheets: [...stylesheets], scripts: [...scripts] }
}

export async function buildViewsModule(viewsDir = defaultViewsDir): Promise<string> {
  const root = path.resolve(viewsDir)
  const rootFile = path.join(root, '@Root/index.tsx')
  const rootCss = (await Bun.file(path.join(root, '@Root/style.css')).exists())
    ? ['/static/@Root/style.css']
    : []
  const rootCssSet = new Set(rootCss)
  const files = [...new Bun.Glob('**/index.tsx').scanSync(root)].sort()
  const imports = [`import Document from ${JSON.stringify(rootFile)}`]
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
    const assets = await collectViewAssets(file, root, rootCssSet)
    const entryLiteral = `{ render: ${alias}, stylesheets: ${JSON.stringify(assets.stylesheets)}, scripts: ${JSON.stringify(assets.scripts)} }`

    imports.push(`import ${alias} from ${JSON.stringify(file)}`)

    for (const key of routeKeys(route)) {
      const existing = seen.get(key)

      if (existing) {
        throw new Error(`Duplicate route "${key}" in ${existing} and ${file}.`)
      }

      seen.set(key, file)
      entries.push(`  ${JSON.stringify(key)}: ${entryLiteral}`)
    }
  }

  const documentLiteral = `{ render: Document, stylesheets: ${JSON.stringify(rootCss)}, scripts: ["/static/client.js"] }`

  return `${imports.join('\n')}\n\nexport const document = ${documentLiteral}\nexport const views = {\n${entries.join(',\n')}\n}\n`
}

export const viewsPlugin: Bun.BunPlugin = {
  name: 'views',
  setup(build) {
    build.onResolve({ filter: virtualViewsPattern }, () => ({
      path: 'virtual:views',
      namespace: 'virtual-views'
    }))

    build.onLoad({ filter: anyPathPattern, namespace: 'virtual-views' }, async () => ({
      contents: await buildViewsModule(defaultViewsDir),
      loader: 'js'
    }))
  }
}
