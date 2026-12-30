import { readAssetManifest } from './assets.ts'
import {
  defaultSenseDir,
  isSenseBenchEnabled,
  readViewRoute,
  relativeViewDir
} from './shared.ts'

import path from 'node:path'

import type { AssetManifest } from './assets.ts'

const defaultViewsDir = path.resolve(
  import.meta.dir,
  '../../app/views'
)
const tsxTranspiler = new Bun.Transpiler({ loader: 'tsx' })
const tsTranspiler = new Bun.Transpiler({ loader: 'ts' })
const localExtensions = ['', '.tsx', '.ts', '/index.tsx', '/index.ts']
const senseExportBlockPattern =
  /^export\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/gm
const senseImportBlockPattern =
  /^\s*import\s+(?!type\b)\{([^}]+)\}\s+from\s+['"]#sense['"]/gm
const whitespacePattern = /\s+/

function routeKeys(route: string): string[] {
  return route !== '/' && route !== '/*' && !route.endsWith('/')
    ? [route, `${route}/`]
    : [route]
}

async function resolveLocalImport(
  fromFile: string,
  specifier: string,
  allowedRoots: readonly string[]
): Promise<string | undefined> {
  if (!specifier.startsWith('.') || specifier.endsWith('.css')) {
    return undefined
  }

  const base = path.resolve(path.dirname(fromFile), specifier)

  for (const ext of localExtensions) {
    const candidate = `${base}${ext}`
    const dir = path.dirname(candidate)
    const allowed = allowedRoots.some((root) =>
      Boolean(relativeViewDir(root, dir))
    )

    if (allowed && (await Bun.file(candidate).exists())) {
      return candidate
    }
  }

  return undefined
}

async function loadSenseExportMap(
  senseRoot: string
): Promise<Map<string, string>> {
  const indexFile = path.join(senseRoot, 'index.ts')
  const file = Bun.file(indexFile)
  const map = new Map<string, string>()

  if (!(await file.exists())) {
    return map
  }

  const source = await file.text()

  for (const match of source.matchAll(senseExportBlockPattern)) {
    const names = match[1]
    const target = match[2]

    if (!target.startsWith('.') || target.startsWith('./bench')) {
      continue
    }

    const resolved = path.resolve(senseRoot, target)

    for (const raw of names.split(',')) {
      const part = raw.trim()

      if (!part || part.startsWith('type ')) {
        continue
      }

      const aliasPieces = part.split(whitespacePattern)
      const exportedName =
        aliasPieces.length === 3 && aliasPieces[1] === 'as'
          ? aliasPieces[2]
          : aliasPieces[0]

      if (exportedName) {
        map.set(exportedName, resolved)
      }
    }
  }

  return map
}

function parseNamedSenseImports(source: string): string[] {
  const names: string[] = []

  for (const match of source.matchAll(senseImportBlockPattern)) {
    for (const raw of match[1].split(',')) {
      const part = raw.trim()

      if (!part || part.startsWith('type ')) {
        continue
      }

      const aliasPieces = part.split(whitespacePattern)
      const importedName = aliasPieces[0]

      if (importedName) {
        names.push(importedName)
      }
    }
  }

  return names
}

function resolveAssetUrl(
  logicalUrl: string,
  manifest: AssetManifest
): string {
  return manifest[logicalUrl] ?? logicalUrl
}

function detectFileRoot(
  file: string,
  viewsRoot: string,
  senseRoot: string
): { root: string; kind: 'view' | 'sense' } | undefined {
  const dir = path.dirname(file)

  if (relativeViewDir(viewsRoot, dir)) {
    return { root: viewsRoot, kind: 'view' }
  }

  if (relativeViewDir(senseRoot, dir)) {
    return { root: senseRoot, kind: 'sense' }
  }

  return undefined
}

export interface ViewAssetFiles {
  stylesheets: string[]
  scripts: string[]
  files: string[]
}

export interface RouteAssetEntry extends ViewAssetFiles {
  rel: string
  file: string
  route: string
  isSenseBench?: boolean
}

export interface ViewAssetGraph {
  routes: RouteAssetEntry[]
}

export async function collectViewAssetFiles(
  entryFile: string,
  root: string,
  senseRoot = defaultSenseDir
): Promise<ViewAssetFiles> {
  const viewsRoot = path.resolve(root)
  const resolvedSenseRoot = path.resolve(senseRoot)
  const senseExports = await loadSenseExportMap(resolvedSenseRoot)
  const stylesheets = new Set<string>()
  const scripts = new Set<string>()
  const visited = new Set<string>()

  async function visit(file: string): Promise<void> {
    if (visited.has(file)) {
      return
    }

    const owner = detectFileRoot(file, viewsRoot, resolvedSenseRoot)

    if (!owner) {
      return
    }

    visited.add(file)

    const dir = path.dirname(file)
    const cssFile = path.join(dir, 'style.css')
    const jsFile = path.join(dir, 'browser.ts')
    const [hasCss, hasJs, source] = await Promise.all([
      Bun.file(cssFile).exists(),
      Bun.file(jsFile).exists(),
      Bun.file(file).text()
    ])
    const scanner = file.endsWith('.tsx')
      ? tsxTranspiler
      : tsTranspiler

    for (const importedName of parseNamedSenseImports(source)) {
      const senseFile = senseExports.get(importedName)

      if (senseFile && !visited.has(senseFile)) {
        await visit(senseFile)
      }
    }

    for (const entry of scanner.scanImports(source)) {
      if (entry.kind !== 'import-statement') {
        continue
      }

      if (entry.path.startsWith('.') && entry.path.endsWith('.css')) {
        const importedCss = path.resolve(dir, entry.path)

        if (
          detectFileRoot(importedCss, viewsRoot, resolvedSenseRoot) &&
          (await Bun.file(importedCss).exists())
        ) {
          stylesheets.add(importedCss)
        }

        continue
      }

      const allowedRoots =
        owner.kind === 'sense' &&
        file.includes(`${path.sep}bench${path.sep}`)
          ? [owner.root, viewsRoot]
          : [owner.root]
      const next = await resolveLocalImport(
        file,
        entry.path,
        allowedRoots
      )

      if (next && !visited.has(next)) {
        await visit(next)
      }
    }

    if (hasCss) {
      stylesheets.add(cssFile)
    }

    if (hasJs) {
      scripts.add(jsFile)
    }
  }

  await visit(entryFile)

  return {
    stylesheets: [...stylesheets],
    scripts: [...scripts],
    files: [...visited]
  }
}

export async function discoverViewAssetGraph(
  viewsDir = defaultViewsDir,
  senseDir = defaultSenseDir,
  includeBench = isSenseBenchEnabled()
): Promise<ViewAssetGraph> {
  const root = path.resolve(viewsDir)
  const senseRoot = path.resolve(senseDir)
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

    const assets = await collectViewAssetFiles(file, root, senseRoot)

    routes.push({
      rel,
      file,
      route,
      stylesheets: assets.stylesheets,
      scripts: assets.scripts,
      files: assets.files
    })
  }

  if (
    includeBench &&
    (await Bun.file(path.join(senseRoot, 'bench/index.tsx')).exists())
  ) {
    const benchDir = path.join(senseRoot, 'bench')
    const benchFiles = [
      ...new Bun.Glob('**/index.tsx').scanSync(benchDir)
    ].sort()

    for (const relFile of benchFiles) {
      const file = path.join(benchDir, relFile)
      const route = await readViewRoute(file)

      if (!route) {
        continue
      }

      const senseRel = relativeViewDir(senseRoot, path.dirname(file))

      if (!senseRel) {
        continue
      }

      const assets = await collectViewAssetFiles(
        file,
        root,
        senseRoot
      )

      if (route === '/sense/:component') {
        const cssSet = new Set(assets.stylesheets)
        const jsSet = new Set(assets.scripts)
        const skipDirs = new Set(['bench', 'themes', '_internal'])

        for (const relCss of [
          ...new Bun.Glob('**/style.css').scanSync(senseRoot)
        ].sort()) {
          const folder = relCss.split('/')[0]

          if (folder && !skipDirs.has(folder)) {
            cssSet.add(path.join(senseRoot, relCss))
          }
        }

        for (const relJs of [
          ...new Bun.Glob('**/browser.ts').scanSync(senseRoot)
        ].sort()) {
          const folder = relJs.split('/')[0]

          if (folder && !skipDirs.has(folder)) {
            jsSet.add(path.join(senseRoot, relJs))
          }
        }

        assets.stylesheets = [...cssSet]
        assets.scripts = [...jsSet]
      }

      routes.push({
        rel: `sense/${senseRel}`,
        file,
        route,
        stylesheets: assets.stylesheets,
        scripts: assets.scripts,
        files: assets.files,
        isSenseBench: true
      })
    }
  }

  return { routes }
}

export async function buildViewsModule(
  viewsDir = defaultViewsDir,
  manifest: AssetManifest = {},
  includeBench = isSenseBenchEnabled()
): Promise<string> {
  const graph = await discoverViewAssetGraph(
    viewsDir,
    defaultSenseDir,
    includeBench
  )
  const imports: string[] = []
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
    const spriteUrl = manifest[`/static/${entry.rel}/sprite.svg`]
    const spriteField = spriteUrl
      ? `, sprite: ${JSON.stringify(spriteUrl)}`
      : ''
    const entryLiteral = `{ render: ${alias}, stylesheets: ${JSON.stringify(stylesheets)}, scripts: ${JSON.stringify(scripts)}${spriteField} }`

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

  const clientScripts = [
    resolveAssetUrl('/static/client.js', manifest)
  ]
  const importBlock = imports.length
    ? `${imports.join('\n')}\n\n`
    : ''

  return `${importBlock}export const clientScripts = ${JSON.stringify(clientScripts)}\nexport const views = {\n${entries.join(',\n')}\n}\n`
}

export const viewsPlugin: Bun.BunPlugin = {
  name: 'views',
  setup(build) {
    build.module('virtual:views', async () => ({
      contents: await buildViewsModule(
        defaultViewsDir,
        await readAssetManifest()
      ),
      loader: 'js'
    }))
  }
}
