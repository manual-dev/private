import { buildMessages } from './i18n.ts'
import './messages.ts'
import { publicPlugin } from './public.ts'

import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const frameworkDir = resolve(import.meta.dir, '..')
const rootDir = resolve(frameworkDir, '../..')
const viewsDir = resolve(rootDir, 'src/app/views')
const messagesDir = resolve(rootDir, 'src/app/messages')
const staticDir = resolve(rootDir, 'dist/static')
const i18nDir = resolve(rootDir, 'dist/i18n')
const clientEntry = resolve(frameworkDir, 'client/client.ts')

const viewAssetGlob = new Bun.Glob('**/{browser.ts,style.css}')
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/

async function buildBrowserAssets(): Promise<void> {
  mkdirSync(staticDir, { recursive: true })

  const viewEntries = [...viewAssetGlob.scanSync(viewsDir)].map(
    (file) => resolve(viewsDir, file)
  )

  const [clientResult, viewsResult] = await Promise.all([
    Bun.build({
      entrypoints: [clientEntry],
      plugins: [publicPlugin],
      outdir: staticDir,
      target: 'browser',
      format: 'esm',
      minify: true,
      sourcemap: 'external',
      publicPath: '/static/',
      naming: '[name].[ext]',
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
        entry: '[dir]/[name].[ext]',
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

  const inputs = new Set([
    ...Object.keys(clientResult.metafile?.inputs ?? {}),
    ...Object.keys(viewsResult.metafile?.inputs ?? {})
  ])

  for (const input of inputs) {
    const file = resolve(input)

    if (
      file.includes('/node_modules/') ||
      !watchFilePattern.test(file)
    ) {
      continue
    }

    await import(file, { with: { type: 'text' } })
  }
}

const isServerEntry = Bun.main
  .replaceAll('\\', '/')
  .endsWith('/start.ts')

if (isServerEntry || !existsSync(i18nDir)) {
  await buildMessages({ viewsDir, messagesDir, outDir: i18nDir })
}

if (isServerEntry || !existsSync(staticDir)) {
  await buildBrowserAssets()
}
