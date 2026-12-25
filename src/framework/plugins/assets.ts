import { createCssPlugin } from './css.ts'
import { eventHandlerNames } from './events.ts'
import { writeRouteIconSprite } from './icons.ts'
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
const defaultNavEntry = resolve(frameworkDir, 'client/navigation.ts')
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/
const cssModulePrefix = 'css-module:'
const cssModuleSuffix = '.module.css'

interface VirtualEntry {
  path: string
  logicalUrl: string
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
  outputs: Record<string, { entryPoint?: string }>,
  logicalUrls: ReadonlyMap<string, string>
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
  const browserFiles = new Set<string>()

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

  rmSync(staticDir, { recursive: true, force: true })
  mkdirSync(staticDir, { recursive: true })

  const navResult = await Bun.build({
    entrypoints: [defaultNavEntry],
    outdir: staticDir,
    target: 'browser',
    format: 'esm',
    splitting: false,
    minify: true,
    sourcemap: 'external',
    publicPath: '/static/',
    naming: { entry: '[name]-[hash].[ext]' },
    metafile: true
  })

  if (!navResult.success) {
    throw new AggregateError(
      navResult.logs,
      'Navigation asset build failed'
    )
  }

  const navOutput = Object.keys(navResult.metafile?.outputs ?? {}).find(
    (outputPath) => outputPath.endsWith('.js')
  )

  if (!navOutput) {
    throw new Error('Navigation asset build produced no JS output')
  }

  const navUrl = toStaticUrl(navOutput)
  const clientResult = await Bun.build({
    entrypoints: [defaultClientEntry],
    outdir: staticDir,
    target: 'browser',
    format: 'esm',
    splitting: false,
    minify: true,
    sourcemap: 'external',
    publicPath: '/static/',
    naming: { entry: '[name]-[hash].[ext]' },
    plugins: [
      {
        name: 'external-navigation',
        setup(build) {
          build.onResolve({ filter: /^\.\/navigation\.ts$/ }, () => ({
            path: navUrl,
            external: true
          }))
        }
      }
    ],
    metafile: true
  })

  if (!clientResult.success) {
    throw new AggregateError(
      clientResult.logs,
      'Client bootstrap build failed'
    )
  }

  const clientOutput = Object.keys(
    clientResult.metafile?.outputs ?? {}
  ).find((outputPath) => outputPath.endsWith('.js'))

  if (!clientOutput) {
    throw new Error('Client bootstrap build produced no JS output')
  }

  const clientUrl = toStaticUrl(clientOutput)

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
    logicalUrls
  )

  manifest['/static/client.js'] = clientUrl
  manifest['/static/navigation.js'] = navUrl

  const manifestValues = new Set(Object.values(manifest))

  for (const outputPath of Object.keys(
    result.metafile?.outputs ?? {}
  )) {
    const normalized = outputPath.replaceAll('\\', '/')

    if (
      normalized.endsWith('.css') &&
      normalized.includes('/__ev_') &&
      !manifestValues.has(toStaticUrl(outputPath))
    ) {
      rmSync(resolve(staticDir, outputPath), { force: true })
    }
  }

  const clientFile = resolve(
    staticDir,
    clientUrl.slice('/static/'.length)
  )
  const clientJs = (await Bun.file(clientFile).text()).replaceAll(
    '</script',
    '<\\/script'
  )
  const clientHash = new Bun.CryptoHasher('sha256')
    .update(clientJs)
    .digest('base64')

  manifest['csp:client-script'] = `sha256-${clientHash}`

  for (const route of graph.routes) {
    const spriteUrl = await writeRouteIconSprite(
      route.rel,
      route.files,
      staticDir
    )

    if (spriteUrl) {
      manifest[`/static/${route.rel}/sprite.svg`] = spriteUrl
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
        file.endsWith('.css') ? undefined : { with: { type: 'text' } }
      )
    }
  }

  return manifest
}
