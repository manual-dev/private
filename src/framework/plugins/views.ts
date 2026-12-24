import { readAssetManifest } from './assets.ts'
import { readViewRoute, relativeViewDir } from './shared.ts'

import path from 'node:path'

import type { AssetManifest } from './assets.ts'

const defaultViewsDir = path.resolve(
  import.meta.dir,
  '../../app/views'
)
const virtualViewsPattern = /^virtual:views$/
const anyPathPattern = /.*/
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
  if (!specifier.startsWith('.') || specifier.endsWith('.css')) {
    return undefined
  }

  const base = path.resolve(path.dirname(fromFile), specifier)

  for (const ext of localExtensions) {
    const candidate = `${base}${ext}`

    if (
      relativeViewDir(root, path.dirname(candidate)) &&
      (await Bun.file(candidate).exists())
    ) {
      return candidate
    }
  }

  return undefined
}

function resolveAssetUrl(
  logicalUrl: string,
  manifest: AssetManifest
): string {
  return manifest[logicalUrl] ?? logicalUrl
}

export interface ViewAssetFiles {
  stylesheets: string[]
  scripts: string[]
}

export interface RouteAssetEntry extends ViewAssetFiles {
  rel: string
  file: string
  route: string
}

export interface ViewAssetGraph {
  rootFile: string
  root: ViewAssetFiles
  routes: RouteAssetEntry[]
}

export async function collectViewAssetFiles(
  entryFile: string,
  root: string,
  exclude: {
    stylesheets?: ReadonlySet<string>
    scripts?: ReadonlySet<string>
  } = {}
): Promise<ViewAssetFiles> {
  const excludeStylesheets = exclude.stylesheets ?? new Set<string>()
  const excludeScripts = exclude.scripts ?? new Set<string>()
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

    const cssFile = path.join(dir, 'style.css')
    const jsFile = path.join(dir, 'browser.ts')
    const [hasCss, hasJs, source] = await Promise.all([
      Bun.file(cssFile).exists(),
      Bun.file(jsFile).exists(),
      Bun.file(file).text()
    ])

    if (hasCss && !excludeStylesheets.has(cssFile)) {
      stylesheets.add(cssFile)
    }

    if (hasJs && !excludeScripts.has(jsFile)) {
      scripts.add(jsFile)
    }

    const scanner = file.endsWith('.tsx')
      ? tsxTranspiler
      : tsTranspiler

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

export async function discoverViewAssetGraph(
  viewsDir = defaultViewsDir
): Promise<ViewAssetGraph> {
  const root = path.resolve(viewsDir)
  const rootFile = path.join(root, '@Root/index.tsx')
  const rootAssets = (await Bun.file(rootFile).exists())
    ? await collectViewAssetFiles(rootFile, root)
    : { stylesheets: [], scripts: [] }
  const exclude = {
    stylesheets: new Set(rootAssets.stylesheets),
    scripts: new Set(rootAssets.scripts)
  }
  const files = [
    ...new Bun.Glob('**/index.tsx').scanSync(root)
  ].sort()
  const routes: RouteAssetEntry[] = []

  for (const relFile of files) {
    const file = path.join(root, relFile)
    const route = await readViewRoute(file)

    if (!route) {
      continue
    }

    const rel = relativeViewDir(root, path.dirname(file))

    if (!rel) {
      continue
    }

    const assets = await collectViewAssetFiles(file, root, exclude)

    routes.push({
      rel,
      file,
      route,
      stylesheets: assets.stylesheets,
      scripts: assets.scripts
    })
  }

  return { rootFile, root: rootAssets, routes }
}

export async function buildViewsModule(
  viewsDir = defaultViewsDir,
  manifest: AssetManifest = {}
): Promise<string> {
  const graph = await discoverViewAssetGraph(viewsDir)
  const imports = [
    `import Document from ${JSON.stringify(graph.rootFile)}`
  ]
  const entries: string[] = []
  const seen = new Map<string, string>()
  let count = 0

  for (const entry of graph.routes) {
    const alias = `V${count++}`
    const stylesheets = entry.stylesheets.length
      ? [resolveAssetUrl(`/static/${entry.rel}/style.css`, manifest)]
      : []
    const scripts = entry.scripts.length
      ? [resolveAssetUrl(`/static/${entry.rel}/browser.js`, manifest)]
      : []
    const entryLiteral = `{ render: ${alias}, stylesheets: ${JSON.stringify(stylesheets)}, scripts: ${JSON.stringify(scripts)} }`

    imports.push(`import ${alias} from ${JSON.stringify(entry.file)}`)

    for (const key of routeKeys(entry.route)) {
      const existing = seen.get(key)

      if (existing) {
        throw new Error(
          `Duplicate route "${key}" in ${existing} and ${entry.file}.`
        )
      }

      seen.set(key, entry.file)
      entries.push(`  ${JSON.stringify(key)}: ${entryLiteral}`)
    }
  }

  const rootStylesheets = graph.root.stylesheets.length
    ? [resolveAssetUrl('/static/@Root/style.css', manifest)]
    : []
  const rootScripts = [resolveAssetUrl('/static/client.js', manifest)]
  const documentLiteral = `{ render: Document, stylesheets: ${JSON.stringify(rootStylesheets)}, scripts: ${JSON.stringify(rootScripts)} }`

  return `${imports.join('\n')}\n\nexport const document = ${documentLiteral}\nexport const views = {\n${entries.join(',\n')}\n}\n`
}

export const viewsPlugin: Bun.BunPlugin = {
  name: 'views',
  setup(build) {
    build.onResolve({ filter: virtualViewsPattern }, () => ({
      path: 'virtual:views',
      namespace: 'virtual-views'
    }))

    build.onLoad(
      { filter: anyPathPattern, namespace: 'virtual-views' },
      async () => ({
        contents: await buildViewsModule(
          defaultViewsDir,
          await readAssetManifest()
        ),
        loader: 'js'
      })
    )
  }
}
