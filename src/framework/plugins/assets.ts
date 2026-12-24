import { publicPlugin } from './public.ts'
import { relativeViewDir } from './shared.ts'
import { discoverViewAssetGraph } from './views.ts'

import { mkdirSync, rmSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'

export type AssetManifest = Record<string, string>

const frameworkDir = resolve(import.meta.dir, '..')
const rootDir = resolve(frameworkDir, '../..')
const defaultViewsDir = resolve(rootDir, 'src/app/views')
const defaultStaticDir = resolve(rootDir, 'dist/static')
const defaultManifestPath = resolve(rootDir, 'dist/manifest.json')
const defaultClientEntry = resolve(frameworkDir, 'client/client.ts')
const defaultEventsClient = resolve(frameworkDir, 'client/events.ts')
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/

function toImportSpecifier(
  fromFile: string,
  targetFile: string
): string {
  const rel = relative(dirname(fromFile), targetFile).replaceAll(
    '\\',
    '/'
  )

  return rel.startsWith('.') ? rel : `./${rel}`
}

function buildCssEntrySource(
  entryPath: string,
  stylesheets: string[]
): string {
  return stylesheets
    .map(
      (file) =>
        `@import ${JSON.stringify(toImportSpecifier(entryPath, file))};`
    )
    .join('\n')
}

function buildJsEntrySource(
  entryPath: string,
  scripts: string[],
  viewsRoot: string
): string {
  const lines: string[] = []
  let hasBrowserModules = false

  for (const [index, file] of scripts.entries()) {
    const scope = relativeViewDir(viewsRoot, dirname(file))
    const specifier = JSON.stringify(
      toImportSpecifier(entryPath, file)
    )

    if (scope && file.endsWith('browser.ts')) {
      hasBrowserModules = true
      lines.push(`import * as m${index} from ${specifier}`)
      lines.push(
        `registerHandlers(${JSON.stringify(scope)}, m${index})`
      )
    } else {
      lines.push(`import ${specifier}`)
    }
  }

  if (hasBrowserModules) {
    lines.unshift(
      `import { registerHandlers } from ${JSON.stringify(toImportSpecifier(entryPath, defaultEventsClient))}`
    )
  }

  return lines.join('\n')
}

function toStaticUrl(outputPath: string): string {
  const normalized = outputPath.replaceAll('\\', '/')
  const rel = normalized.startsWith('./')
    ? normalized.slice(2)
    : normalized

  return `/static/${rel}`
}

function collectManifest(
  outputs: Record<string, { entryPoint?: string }>,
  logicalUrls: ReadonlyMap<string, string>
): AssetManifest {
  const manifest: AssetManifest = {}

  for (const [outputPath, meta] of Object.entries(outputs)) {
    if (!meta.entryPoint) {
      continue
    }

    const logicalUrl = logicalUrls.get(resolve(meta.entryPoint))

    if (logicalUrl) {
      manifest[logicalUrl] = toStaticUrl(outputPath)
    }
  }

  return manifest
}

export async function readAssetManifest(
  manifestPath = defaultManifestPath
): Promise<AssetManifest> {
  const file = Bun.file(manifestPath)

  return (await file.exists()) ? await file.json() : {}
}

export async function buildClientAssets(
  viewsDir = defaultViewsDir,
  staticDir = defaultStaticDir
): Promise<AssetManifest> {
  const viewsRoot = resolve(viewsDir)
  const manifestPath = resolve(staticDir, '..', 'manifest.json')
  const graph = await discoverViewAssetGraph(viewsRoot)
  const virtualEntries: Array<{
    path: string
    logicalUrl: string
    contents: string
  }> = []

  if (graph.root.stylesheets.length) {
    const entry = resolve(viewsRoot, '@Root/bundle.css')

    virtualEntries.push({
      path: entry,
      logicalUrl: '/static/@Root/style.css',
      contents: buildCssEntrySource(entry, graph.root.stylesheets)
    })
  }

  const rootJsEntry = resolve(viewsRoot, 'client.js')

  virtualEntries.push({
    path: rootJsEntry,
    logicalUrl: '/static/client.js',
    contents: buildJsEntrySource(
      rootJsEntry,
      [defaultClientEntry, ...graph.root.scripts],
      viewsRoot
    )
  })

  for (const route of graph.routes) {
    if (route.stylesheets.length) {
      const entry = resolve(viewsRoot, route.rel, 'bundle.css')

      virtualEntries.push({
        path: entry,
        logicalUrl: `/static/${route.rel}/style.css`,
        contents: buildCssEntrySource(entry, route.stylesheets)
      })
    }

    if (route.scripts.length) {
      const entry = resolve(viewsRoot, route.rel, 'bundle.js')

      virtualEntries.push({
        path: entry,
        logicalUrl: `/static/${route.rel}/browser.js`,
        contents: buildJsEntrySource(entry, route.scripts, viewsRoot)
      })
    }
  }

  const entrypoints = virtualEntries.map((entry) => entry.path)
  const files = Object.fromEntries(
    virtualEntries.map((entry) => [entry.path, entry.contents])
  )
  const logicalUrls = new Map(
    virtualEntries.map((entry) => [entry.path, entry.logicalUrl])
  )

  rmSync(staticDir, { recursive: true, force: true })
  mkdirSync(staticDir, { recursive: true })

  const result = await Bun.build({
    entrypoints,
    files,
    plugins: [publicPlugin],
    root: viewsRoot,
    outdir: staticDir,
    target: 'browser',
    format: 'esm',
    splitting: true,
    minify: true,
    sourcemap: 'external',
    publicPath: '/static/',
    external: ['/public/*'],
    naming: {
      entry: '[dir]/[name]-[hash].[ext]',
      chunk: 'chunks/[hash].[ext]'
    },
    metafile: true
  })

  if (!result.success) {
    throw new AggregateError(
      result.logs,
      'Browser asset build failed'
    )
  }

  const manifest = collectManifest(
    result.metafile?.outputs ?? {},
    logicalUrls
  )

  await Bun.write(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`
  )

  for (const input of Object.keys(result.metafile?.inputs ?? {})) {
    const file = resolve(input)

    if (
      !logicalUrls.has(file) &&
      !file.includes('/node_modules/') &&
      watchFilePattern.test(file)
    ) {
      await import(file, { with: { type: 'text' } })
    }
  }

  return manifest
}
