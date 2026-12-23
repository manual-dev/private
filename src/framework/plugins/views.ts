import { readAssetManifest } from './assets.ts'
import { readViewRoute, relativeViewDir } from './shared.ts'

import path from 'node:path'

import type { AssetManifest } from './assets.ts'

const virtualViewsPattern = /^virtual:views$/
const anyPathPattern = /.*/
const defaultViewsDir = path.resolve(
  import.meta.dir,
  '../../app/views'
)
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

async function collectViewAssets(
  entryFile: string,
  root: string,
  manifest: AssetManifest,
  excludeStylesheets: ReadonlySet<string> = new Set(),
  excludeScripts: ReadonlySet<string> = new Set()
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
      const href = resolveAssetUrl(
        `/static/${rel}/style.css`,
        manifest
      )

      if (!excludeStylesheets.has(href)) {
        stylesheets.add(href)
      }
    }

    if (hasJs) {
      const src = resolveAssetUrl(
        `/static/${rel}/browser.js`,
        manifest
      )

      if (!excludeScripts.has(src)) {
        scripts.add(src)
      }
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

export async function buildViewsModule(
  viewsDir = defaultViewsDir,
  manifest: AssetManifest = {}
): Promise<string> {
  const root = path.resolve(viewsDir)
  const rootFile = path.join(root, '@Root/index.tsx')
  const rootAssets = (await Bun.file(rootFile).exists())
    ? await collectViewAssets(rootFile, root, manifest)
    : { stylesheets: [], scripts: [] }
  const rootCssSet = new Set(rootAssets.stylesheets)
  const rootJsSet = new Set(rootAssets.scripts)
  const files = [
    ...new Bun.Glob('**/index.tsx').scanSync(root)
  ].sort()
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
    const assets = await collectViewAssets(
      file,
      root,
      manifest,
      rootCssSet,
      rootJsSet
    )
    const entryLiteral = `{ render: ${alias}, stylesheets: ${JSON.stringify(assets.stylesheets)}, scripts: ${JSON.stringify(assets.scripts)} }`

    imports.push(`import ${alias} from ${JSON.stringify(file)}`)

    for (const key of routeKeys(route)) {
      const existing = seen.get(key)

      if (existing) {
        throw new Error(
          `Duplicate route "${key}" in ${existing} and ${file}.`
        )
      }

      seen.set(key, file)
      entries.push(`  ${JSON.stringify(key)}: ${entryLiteral}`)
    }
  }

  const clientScripts = [
    ...new Set([
      ...rootAssets.scripts,
      resolveAssetUrl('/static/client.js', manifest)
    ])
  ]
  const documentLiteral = `{ render: Document, stylesheets: ${JSON.stringify(rootAssets.stylesheets)}, scripts: ${JSON.stringify(clientScripts)} }`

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
