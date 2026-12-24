import { createCssPlugin } from './css.ts'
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
const defaultEventsClient = resolve(frameworkDir, 'client/events.ts')
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/
const cssModulePrefix = 'css-module:'
const cssModuleSuffix = '.module.css'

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
  stylesheets: string[],
  viewsRoot: string
): string {
  const lines: string[] = []
  let hasBrowserModules = false

  for (const file of stylesheets) {
    lines.push(
      `import ${JSON.stringify(toImportSpecifier(entryPath, file))}`
    )
  }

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

    if (
      logicalUrl &&
      ((logicalUrl.endsWith('.js') && outputPath.endsWith('.js')) ||
        (logicalUrl.endsWith('.css') && outputPath.endsWith('.css')))
    ) {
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
  const virtualEntries: Array<{
    path: string
    logicalUrl: string
    cssBundleUrl?: string
    contents: string
  }> = []

  const rootJsEntry = resolve(viewsRoot, 'client.js')

  virtualEntries.push({
    path: rootJsEntry,
    logicalUrl: '/static/client.js',
    cssBundleUrl: graph.root.stylesheets.length
      ? '/static/@Root/style.css'
      : undefined,
    contents: buildJsEntrySource(
      rootJsEntry,
      [defaultClientEntry, ...graph.root.scripts],
      graph.root.stylesheets,
      viewsRoot
    )
  })

  for (const route of graph.routes) {
    if (route.scripts.length) {
      const entry = resolve(viewsRoot, route.rel, 'bundle.js')

      virtualEntries.push({
        path: entry,
        logicalUrl: `/static/${route.rel}/browser.js`,
        cssBundleUrl: route.stylesheets.length
          ? `/static/${route.rel}/style.css`
          : undefined,
        contents: buildJsEntrySource(
          entry,
          route.scripts,
          route.stylesheets,
          viewsRoot
        )
      })
    } else if (route.stylesheets.length) {
      const entry = resolve(viewsRoot, route.rel, 'bundle.css')

      virtualEntries.push({
        path: entry,
        logicalUrl: `/static/${route.rel}/style.css`,
        contents: buildCssEntrySource(entry, route.stylesheets)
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
