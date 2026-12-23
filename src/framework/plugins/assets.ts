import { publicPlugin } from './public.ts'

import { mkdirSync, rmSync } from 'node:fs'
import { relative, resolve } from 'node:path'

export type AssetManifest = Record<string, string>

const frameworkDir = resolve(import.meta.dir, '..')
const rootDir = resolve(frameworkDir, '../..')
const defaultViewsDir = resolve(rootDir, 'src/app/views')
const defaultStaticDir = resolve(rootDir, 'dist/static')
const defaultManifestPath = resolve(rootDir, 'dist/manifest.json')
const defaultClientEntry = resolve(frameworkDir, 'client/client.ts')
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/
const compressibleAssetPattern = '**/*.{js,css,mjs,svg}'

async function compressStaticAssets(
  staticDir: string
): Promise<void> {
  const files = [
    ...new Bun.Glob(compressibleAssetPattern).scanSync(staticDir)
  ]

  await Promise.all(
    files.map(async (rel) => {
      const filePath = resolve(staticDir, rel)
      const source = new Uint8Array(
        await Bun.file(filePath).arrayBuffer()
      )
      const compressed = await Bun.zstdCompress(source, { level: 19 })

      if (compressed.byteLength < source.byteLength) {
        await Bun.write(`${filePath}.zst`, compressed)
      }
    })
  )
}

function toLogicalUrl(entryPoint: string, viewsDir: string): string {
  const file = resolve(entryPoint)

  if (file === defaultClientEntry) {
    return '/static/client.js'
  }

  const rel = relative(viewsDir, file).replaceAll('\\', '/')

  return rel.endsWith('.ts')
    ? `/static/${rel.slice(0, -3)}.js`
    : `/static/${rel}`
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
  viewsDir: string
): AssetManifest {
  const manifest: AssetManifest = {}

  for (const [outputPath, meta] of Object.entries(outputs)) {
    if (!meta.entryPoint) {
      continue
    }

    manifest[toLogicalUrl(meta.entryPoint, viewsDir)] =
      toStaticUrl(outputPath)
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
  const manifestPath = resolve(staticDir, '..', 'manifest.json')

  rmSync(staticDir, { recursive: true, force: true })
  mkdirSync(staticDir, { recursive: true })

  const viewEntries = [
    ...new Bun.Glob('**/{browser.ts,style.css}').scanSync(viewsDir)
  ]
    .sort()
    .map((file) => resolve(viewsDir, file))

  const [clientResult, viewsResult] = await Promise.all([
    Bun.build({
      entrypoints: [defaultClientEntry],
      plugins: [publicPlugin],
      outdir: staticDir,
      target: 'browser',
      format: 'esm',
      minify: true,
      sourcemap: 'external',
      publicPath: '/static/',
      naming: '[name]-[hash].[ext]',
      metafile: true
    }),
    Bun.build({
      entrypoints: viewEntries,
      plugins: [publicPlugin],
      root: viewsDir,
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
  ])

  for (const result of [clientResult, viewsResult]) {
    if (!result.success) {
      throw new AggregateError(
        result.logs,
        'Browser asset build failed'
      )
    }
  }

  const manifest: AssetManifest = {
    ...collectManifest(
      clientResult.metafile?.outputs ?? {},
      viewsDir
    ),
    ...collectManifest(viewsResult.metafile?.outputs ?? {}, viewsDir)
  }

  await Promise.all([
    Bun.write(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`),
    compressStaticAssets(staticDir)
  ])

  const inputs = new Set([
    ...Object.keys(clientResult.metafile?.inputs ?? {}),
    ...Object.keys(viewsResult.metafile?.inputs ?? {})
  ])

  for (const input of inputs) {
    const file = resolve(input)

    if (
      !file.includes('/node_modules/') &&
      watchFilePattern.test(file)
    ) {
      await import(file, { with: { type: 'text' } })
    }
  }

  return manifest
}
