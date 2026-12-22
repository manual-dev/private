import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, extname, relative, resolve } from 'node:path'

import type { BuildManifest } from '../view-assets.ts'

const frameworkDir = resolve(import.meta.dir, '..')
const rootDir = resolve(frameworkDir, '../..')
const srcDir = resolve(rootDir, 'src')
const viewsDir = resolve(srcDir, 'app/views')
const staticDir = resolve(rootDir, 'dist/static')
const manifestPath = resolve(rootDir, 'dist/manifest.json')
const clientEntry = resolve(frameworkDir, 'client/index.ts')

const assetPattern =
  /\.(?:svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|eot)$/i
const externalUrlPattern = /^(?:https?:|data:|\/)/
const leadingDotSlash = /^\.\//
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/
const assetGlob = new Bun.Glob(
  '**/*.{svg,png,jpg,jpeg,webp,avif,gif,ico,woff,woff2,ttf,otf,eot}'
)
const viewGlob = new Bun.Glob('**/index.tsx')

export interface BuildResult {
  staticDir: string
  manifestPath: string
  watchFiles: string[]
}

function writeAsset(
  filePath: string,
  cache: Map<string, string>
): { key: string; href: string; write?: Promise<number> } {
  const key = relative(rootDir, filePath).replaceAll('\\', '/')
  const existing = cache.get(key)

  if (existing) {
    return { key, href: existing }
  }

  const bytes = readFileSync(filePath)
  const hash = Bun.hash(bytes).toString(36)
  const filename = `${hash}${extname(filePath).toLowerCase()}`
  const href = `/static/${filename}`

  return {
    key,
    href,
    write: Bun.write(resolve(staticDir, filename), bytes)
  }
}

async function buildBrowserAssets(): Promise<void> {
  mkdirSync(staticDir, { recursive: true })

  const manifest: BuildManifest = { views: {}, assets: {} }
  const cache = new Map<string, string>()
  const writes: Promise<number>[] = []

  for (const rel of assetGlob.scanSync(viewsDir)) {
    const emitted = writeAsset(resolve(viewsDir, rel), cache)

    cache.set(emitted.key, emitted.href)
    manifest.assets[emitted.key] = emitted.href

    if (emitted.write) {
      writes.push(emitted.write)
    }
  }

  const entrypoints = [clientEntry]
  const files: Record<string, string> = {}
  const targets = new Map<
    string,
    { key: string; field: 'browserScript' | 'stylesheet' }
  >()

  for (const rel of viewGlob.scanSync(viewsDir)) {
    const viewFile = resolve(viewsDir, rel)
    const viewKey = relative(rootDir, viewFile).replaceAll('\\', '/')
    const viewDir = dirname(viewFile)
    const browserFile = resolve(viewDir, 'browser.ts')
    const styleFile = resolve(viewDir, 'style.css')

    if (await Bun.file(browserFile).exists()) {
      const virtualEntry = resolve(viewDir, '__entry.ts')

      files[virtualEntry] =
        `import ${JSON.stringify(clientEntry)}; import ${JSON.stringify(browserFile)};`
      entrypoints.push(virtualEntry)
      targets.set(virtualEntry, {
        key: viewKey,
        field: 'browserScript'
      })
    }

    if (await Bun.file(styleFile).exists()) {
      entrypoints.push(styleFile)
      targets.set(styleFile, {
        key: viewKey,
        field: 'stylesheet'
      })
    }
  }

  const assetPlugin: Bun.BunPlugin = {
    name: 'dforum-build-assets',
    setup(build) {
      build.onResolve({ filter: assetPattern }, (args) => {
        if (
          args.kind !== 'url-token' ||
          externalUrlPattern.test(args.path)
        ) {
          return null
        }

        const filePath = resolve(dirname(args.importer), args.path)
        const emitted = writeAsset(filePath, cache)

        cache.set(emitted.key, emitted.href)
        manifest.assets[emitted.key] = emitted.href

        if (emitted.write) {
          writes.push(emitted.write)
        }

        return { path: emitted.href, external: true }
      })

      build.onLoad({ filter: assetPattern }, (args) => {
        const emitted = writeAsset(args.path, cache)

        cache.set(emitted.key, emitted.href)
        manifest.assets[emitted.key] = emitted.href

        if (emitted.write) {
          writes.push(emitted.write)
        }

        return {
          contents: `export default ${JSON.stringify(emitted.href)}`,
          loader: 'js'
        }
      })
    }
  }

  const result = await Bun.build({
    entrypoints,
    files,
    plugins: [assetPlugin],
    root: srcDir,
    outdir: staticDir,
    target: 'browser',
    format: 'esm',
    splitting: true,
    minify: true,
    sourcemap: 'external',
    publicPath: '/static/',
    naming: '[hash].[ext]',
    metafile: true
  })

  if (!result.success) {
    throw new AggregateError(
      result.logs,
      'Browser asset build failed'
    )
  }

  for (const [outFile, meta] of Object.entries(
    result.metafile?.outputs ?? {}
  )) {
    if (!meta.entryPoint) {
      continue
    }

    const entry = resolve(meta.entryPoint)
    const href = `/static/${outFile.replace(leadingDotSlash, '')}`

    if (entry === clientEntry) {
      manifest.clientScript = href
      continue
    }

    const target = targets.get(entry)

    if (target) {
      manifest.views[target.key] ??= {}
      manifest.views[target.key][target.field] = href
    }
  }

  await Promise.all([
    ...writes,
    Bun.write(manifestPath, JSON.stringify(manifest, null, 2))
  ])

  for (const input of Object.keys(result.metafile?.inputs ?? {})) {
    const file = resolve(input)

    if (
      file in files ||
      file.includes('/node_modules/') ||
      !watchFilePattern.test(file)
    ) {
      continue
    }

    await import(file, { with: { type: 'text' } })
  }
}

const isServerEntry = Bun.main.replaceAll('\\', '/').endsWith('/start.ts')

if (isServerEntry || !existsSync(manifestPath)) {
  await buildBrowserAssets()
}
