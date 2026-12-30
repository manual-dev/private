import { createCssPlugin } from './css.ts'
import { resolveEventScope } from './events.ts'
import { writeRouteIconSprite } from './icons.ts'
import { publicPlugin } from './public.ts'
import { defaultSenseDir, isSenseBenchEnabled } from './shared.ts'
import { discoverViewAssetGraph } from './views.ts'

import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

export type AssetManifest = Record<string, string>

const frameworkDir = resolve(import.meta.dir, '..')
const rootDir = resolve(frameworkDir, '../..')
const defaultViewsDir = resolve(rootDir, 'src/app/views')
const defaultStaticDir = resolve(rootDir, 'dist/static')
const defaultManifestPath = resolve(rootDir, 'dist/manifest.json')
const defaultClientEntry = resolve(frameworkDir, 'client/client.ts')
const defaultNavEntry = resolve(frameworkDir, 'client/navigation.ts')
const defaultRegistryEntry = resolve(
  frameworkDir,
  'client/registry.ts'
)
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/
const scriptClosePattern = /<\/script/gi
const navImportPattern = /^\.\/navigation\.ts$/
const cssModulePrefix = 'css-module:'
const cssModuleSuffix = '.module.css'

async function buildSingleScript(
  entrypoint: string,
  staticDir: string,
  label: string,
  plugins?: Bun.BunPlugin[]
): Promise<string> {
  const result = await Bun.build({
    entrypoints: [entrypoint],
    outdir: staticDir,
    target: 'browser',
    format: 'esm',
    splitting: false,
    minify: true,
    sourcemap: 'external',
    publicPath: '/static/',
    naming: { entry: '[name]-[hash].[ext]' },
    ...(plugins ? { plugins } : {}),
    metafile: true
  })

  if (!result.success) {
    throw new AggregateError(result.logs, `${label} build failed`)
  }

  const output = Object.keys(result.metafile?.outputs ?? {}).find(
    (outputPath) => outputPath.endsWith('.js')
  )

  if (!output) {
    throw new Error(`${label} build produced no JS output`)
  }

  return toStaticUrl(output)
}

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

function buildRouteJsEntry(
  entryPath: string,
  scripts: readonly string[],
  viewsRoot: string,
  senseRoot: string
): string {
  const imports: string[] = [
    `import { registerHandlers } from ${JSON.stringify(
      toImportSpecifier(entryPath, defaultRegistryEntry)
    )}`
  ]
  const registrations: string[] = []

  for (const [index, file] of scripts.entries()) {
    const scope = resolveEventScope(
      dirname(file),
      viewsRoot,
      senseRoot
    )

    if (!scope) {
      continue
    }

    const alias = `h${index}`

    imports.push(
      `import * as ${alias} from ${JSON.stringify(
        toImportSpecifier(entryPath, file)
      )}`
    )
    registrations.push(
      `registerHandlers(${JSON.stringify(scope)}, ${alias})`
    )
  }

  return `${imports.join('\n')}\n\n${registrations.join('\n')}\n`
}

function emitSenseThemes(
  senseRoot: string,
  staticDir: string
): string[] {
  const themesDir = join(senseRoot, 'themes')

  if (!existsSync(themesDir)) {
    return []
  }

  const outDir = join(staticDir, 'sense', 'themes')
  const files = [...new Bun.Glob('*.css').scanSync(themesDir)].sort()

  mkdirSync(outDir, { recursive: true })

  for (const filename of files) {
    copyFileSync(join(themesDir, filename), join(outDir, filename))
  }

  return files.map((filename) => `/static/sense/themes/${filename}`)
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
  staticDir = defaultStaticDir,
  options?: { senseDir?: string; includeBench?: boolean }
): Promise<AssetManifest> {
  const viewsRoot = resolve(viewsDir)
  const senseRoot = resolve(options?.senseDir ?? defaultSenseDir)
  const includeBench = options?.includeBench ?? isSenseBenchEnabled()
  const manifestPath = resolve(staticDir, '..', 'manifest.json')
  const graph = await discoverViewAssetGraph(
    viewsRoot,
    senseRoot,
    includeBench
  )
  const virtualEntries: VirtualEntry[] = []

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
      const entry = resolve(viewsRoot, route.rel, 'bundle.ts')

      virtualEntries.push({
        path: entry,
        logicalUrl: `/static/${route.rel}/browser.js`,
        contents: buildRouteJsEntry(
          entry,
          route.scripts,
          viewsRoot,
          senseRoot
        )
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

  emitSenseThemes(senseRoot, staticDir)

  const navUrl = await buildSingleScript(
    defaultNavEntry,
    staticDir,
    'Navigation asset'
  )
  const clientUrl = await buildSingleScript(
    defaultClientEntry,
    staticDir,
    'Client bootstrap',
    [
      {
        name: 'external-navigation',
        setup(build) {
          build.onResolve({ filter: navImportPattern }, () => ({
            path: navUrl,
            external: true
          }))
        }
      }
    ]
  )

  const result = await Bun.build({
    entrypoints,
    files,
    plugins: [publicPlugin, createCssPlugin([viewsRoot, senseRoot])],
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

  for (const [outputPath, meta] of Object.entries(
    result.metafile?.outputs ?? {}
  )) {
    const normalized = outputPath.replaceAll('\\', '/')

    if (
      normalized.endsWith('.css') &&
      meta.entryPoint &&
      !resolve(meta.entryPoint).endsWith('.css') &&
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
    scriptClosePattern,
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
