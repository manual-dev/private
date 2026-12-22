import { rmSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import {
  staticAssetBuildPlugin,
  writeStaticAssets
} from './assets.ts'
import { Document, viewModules } from './view-modules.ts'

const rootDir = resolve(import.meta.dir, '../..')
const staticDir = resolve(rootDir, 'dist/static')
const clientEntry = resolve(import.meta.dir, 'client/index.ts')

export async function buildBrowserAssets(): Promise<string> {
  rmSync(staticDir, { recursive: true, force: true })

  const entrypoints = [clientEntry]
  const files: Record<string, string> = {}
  const targets = new Map<
    string,
    { assign: (href: string) => void }
  >([[clientEntry, { assign: (href) => (Document.browserScript = href) }]])

  await Promise.all(
    Object.entries(viewModules).map(async ([file, mod], index) => {
      const dir = new URL('./', new URL(file, import.meta.url))
      const browserFile = Bun.fileURLToPath(new URL('browser.ts', dir))
      const styleFile = Bun.fileURLToPath(new URL('style.css', dir))

      if (await Bun.file(browserFile).exists()) {
        const virtualEntry = resolve(
          rootDir,
          `__entry_${index}.ts`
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
    throw new AggregateError(result.logs, 'Browser asset build failed')
  }

  for (const [outFile, meta] of Object.entries(
    result.metafile?.outputs ?? {}
  )) {
    if (!meta.entryPoint) {
      continue
    }

    const entry = resolve(meta.entryPoint)
    const href = `/static/${basename(outFile)}`

    targets.get(entry)?.assign(href)
  }

  await writeStaticAssets(staticDir)

  return staticDir
}
