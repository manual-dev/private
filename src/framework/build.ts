import { rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import {
  staticAssetBuildPlugin,
  writeStaticAssets
} from './assets.ts'
import { Document, viewModules } from './view-modules.ts'

const isDev = Bun.env.NODE_ENV !== 'production'
const rootDir = resolve(import.meta.dir, '../..')
const srcDir = resolve(rootDir, 'src')
const staticDir = resolve(rootDir, 'dist/static')
const clientEntry = resolve(import.meta.dir, 'client/index.ts')

export async function buildBrowserAssets(): Promise<string> {
  rmSync(staticDir, { recursive: true, force: true })

  const entrypoints = [clientEntry]
  const files: Record<string, string> = {}
  const targets = new Map<string, { assign: (href: string) => void }>(
    [
      [
        clientEntry,
        { assign: (href) => (Document.browserScript = href) }
      ]
    ]
  )

  await Promise.all(
    Object.entries(viewModules).map(async ([file, mod]) => {
      const dir = new URL('./', new URL(file, import.meta.url))
      const browserFile = Bun.fileURLToPath(
        new URL('browser.ts', dir)
      )
      const styleFile = Bun.fileURLToPath(new URL('style.css', dir))

      if (await Bun.file(browserFile).exists()) {
        const virtualEntry = resolve(
          dirname(browserFile),
          '__entry.ts'
        )

        files[virtualEntry] =
          `import ${JSON.stringify(clientEntry)}; import ${JSON.stringify(browserFile)};`
        entrypoints.push(virtualEntry)
        targets.set(virtualEntry, {
          assign: (href) => (mod.default.browserScript = href)
        })
      }

      if (await Bun.file(styleFile).exists()) {
        entrypoints.push(styleFile)
        targets.set(styleFile, {
          assign: (href) => (mod.default.stylesheet = href)
        })
      }
    })
  )

  const result = await Bun.build({
    entrypoints,
    files,
    plugins: [staticAssetBuildPlugin],
    root: srcDir,
    outdir: staticDir,
    target: 'browser',
    format: 'esm',
    splitting: true,
    minify: !isDev,
    sourcemap: 'external',
    publicPath: '/static/',
    naming: isDev
      ? {
          entry: '[dir]/[name].[ext]',
          chunk: 'chunks/[name].[ext]',
          asset: '[dir]/[name].[ext]'
        }
      : '[hash].[ext]',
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
    const href = `/static/${outFile.replace(/^\.\//, '')}`

    targets.get(entry)?.assign(href)
  }

  await writeStaticAssets(staticDir)

  if (isDev) {
    for (const input of Object.keys(result.metafile?.inputs ?? {})) {
      const file = resolve(input)

      if (
        file in files ||
        file.includes('/node_modules/') ||
        !/\.(?:css|ts|tsx|js|jsx|mjs)$/.test(file)
      ) {
        continue
      }

      await import(file, { with: { type: 'text' } })
    }
  }

  return staticDir
}
