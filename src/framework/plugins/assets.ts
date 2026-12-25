import { createCssPlugin } from './css.ts'
import { eventHandlerNames } from './events.ts'
import { publicPlugin } from './public.ts'
import { relativeViewDir } from './shared.ts'
import { discoverViewAssetGraph } from './views.ts'

import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'

export type AssetManifest = Record<string, string>

const frameworkDir = resolve(import.meta.dir, '..')
const rootDir = resolve(frameworkDir, '../..')
const defaultViewsDir = resolve(rootDir, 'src/app/views')
const defaultStaticDir = resolve(rootDir, 'dist/static')
const defaultManifestPath = resolve(rootDir, 'dist/manifest.json')
const defaultClientEntry = resolve(frameworkDir, 'client/client.ts')
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/
const cssModulePrefix = 'css-module:'
const cssModuleSuffix = '.module.css'

interface VirtualEntry {
  path: string
  logicalUrl: string
  cssBundleUrl?: string
  contents: string
}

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

function buildRootEntrySource(
  entryPath: string,
  scripts: string[],
  stylesheets: string[]
): string {
  const lines: string[] = []

  for (const file of stylesheets) {
    lines.push(
      `import ${JSON.stringify(toImportSpecifier(entryPath, file))}`
    )
  }

  for (const file of scripts) {
    lines.push(
      `import ${JSON.stringify(toImportSpecifier(entryPath, file))}`
    )
  }

  return lines.join('\n')
}

async function collectHandlerEntries(
  browserFiles: ReadonlySet<string>,
  viewsRoot: string
): Promise<VirtualEntry[]> {
  const entries: VirtualEntry[] = []

  for (const file of browserFiles) {
    if (!file.endsWith('browser.ts')) {
      continue
    }

    const scope = relativeViewDir(viewsRoot, dirname(file))

    if (!scope) {
      continue
    }

    const source = await Bun.file(file).text()
    const names = eventHandlerNames(source)

    for (const name of names) {
      const entryPath = resolve(viewsRoot, scope, `__ev_${name}.ts`)
      const specifier = JSON.stringify(
        toImportSpecifier(entryPath, file)
      )

      entries.push({
        path: entryPath,
        logicalUrl: `${scope}/${name}`,
        contents: `export { ${name} } from ${specifier}\n`
      })
    }
  }

  return entries
}

function toStaticUrl(outputPath: string): string {
  const normalized = outputPath.replaceAll('\\', '/')
  const rel = normalized.startsWith('./')
    ? normalized.slice(2)
    : normalized

  return `/static/${rel}`
}

function toWatchFile(input: string): string {
  if (input.startsWith(cssModulePrefix)) {
    const modulePath = input.slice(cssModulePrefix.length)

    return modulePath.endsWith(cssModuleSuffix)
      ? `${modulePath.slice(0, -cssModuleSuffix.length)}.css`
      : modulePath
  }

  return resolve(input)
}

function collectManifest(
  outputs: Record<string, { entryPoint?: string; cssBundle?: string }>,
  logicalUrls: ReadonlyMap<string, string>,
  cssBundleUrls: ReadonlyMap<string, string>
): AssetManifest {
  const manifest: AssetManifest = {}

  for (const [outputPath, meta] of Object.entries(outputs)) {
    if (!meta.entryPoint) {
      continue
    }

    const entryPath = resolve(meta.entryPoint)
    const logicalUrl = logicalUrls.get(entryPath)
    const matchesOutput = logicalUrl?.endsWith('.css')
      ? outputPath.endsWith('.css')
      : outputPath.endsWith('.js')

    if (logicalUrl && matchesOutput) {
      manifest[logicalUrl] = toStaticUrl(outputPath)
    }

    const cssLogicalUrl = cssBundleUrls.get(entryPath)

    if (cssLogicalUrl && meta.cssBundle) {
      manifest[cssLogicalUrl] = toStaticUrl(meta.cssBundle)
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
  const virtualEntries: VirtualEntry[] = []
  const browserFiles = new Set<string>(graph.root.scripts)
  const rootJsEntry = resolve(viewsRoot, 'client.js')

  virtualEntries.push({
    path: rootJsEntry,
    logicalUrl: '/static/client.js',
    cssBundleUrl: graph.root.stylesheets.length
      ? '/static/@Root/style.css'
      : undefined,
    contents: buildRootEntrySource(
      rootJsEntry,
      [defaultClientEntry, ...graph.root.scripts],
      graph.root.stylesheets
    )
  })

  for (const route of graph.routes) {
    for (const script of route.scripts) {
      browserFiles.add(script)
    }

    if (route.stylesheets.length) {
      const entry = resolve(viewsRoot, route.rel, 'bundle.css')

      virtualEntries.push({
        path: entry,
        logicalUrl: `/static/${route.rel}/style.css`,
        contents: buildCssEntrySource(entry, route.stylesheets)
      })
    }
  }

  virtualEntries.push(
    ...(await collectHandlerEntries(browserFiles, viewsRoot))
  )

  const entrypoints = virtualEntries.map((entry) => entry.path)
  const files = Object.fromEntries(
    virtualEntries.map((entry) => [entry.path, entry.contents])
  )
  const logicalUrls = new Map(
    virtualEntries.map((entry) => [entry.path, entry.logicalUrl])
  )
  const cssBundleUrls = new Map(
    virtualEntries
      .filter((entry) => entry.cssBundleUrl)
      .map((entry) => [entry.path, entry.cssBundleUrl!])
  )

  rmSync(staticDir, { recursive: true, force: true })
  mkdirSync(staticDir, { recursive: true })

  const result = await Bun.build({
    entrypoints,
    files,
    plugins: [publicPlugin, createCssPlugin(viewsRoot)],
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
    logicalUrls,
    cssBundleUrls
  )
  const manifestValues = new Set(Object.values(manifest))

  for (const outputPath of Object.keys(result.metafile?.outputs ?? {})) {
    const normalized = outputPath.replaceAll('\\', '/')

    if (
      normalized.endsWith('.css') &&
      normalized.includes('/__ev_') &&
      !manifestValues.has(toStaticUrl(outputPath))
    ) {
      rmSync(resolve(staticDir, outputPath), { force: true })
    }
  }

  await Bun.write(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`
  )

  for (const input of Object.keys(result.metafile?.inputs ?? {})) {
    const file = toWatchFile(input)

    if (
      !logicalUrls.has(file) &&
      !file.includes('/node_modules/') &&
      watchFilePattern.test(file) &&
      existsSync(file)
    ) {
      await import(
        file,
        file.endsWith('.css')
          ? undefined
          : { with: { type: 'text' } }
      )
    }
  }

  return manifest
}
