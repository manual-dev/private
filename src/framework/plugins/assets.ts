import { publicPlugin } from './public.ts'

import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const frameworkDir = resolve(import.meta.dir, '..')
const rootDir = resolve(frameworkDir, '../..')
const defaultViewsDir = resolve(rootDir, 'src/app/views')
const defaultStaticDir = resolve(rootDir, 'dist/static')
const defaultClientEntry = resolve(frameworkDir, 'client/client.ts')
const watchFilePattern = /\.(?:css|ts|tsx|js|jsx|mjs)$/

export async function buildClientAssets(
  viewsDir = defaultViewsDir,
  staticDir = defaultStaticDir
): Promise<void> {
  mkdirSync(staticDir, { recursive: true })

  const viewEntries = [...new Bun.Glob('**/{browser.ts,style.css}').scanSync(viewsDir)]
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
      naming: { entry: '[dir]/[name].[ext]', chunk: 'chunks/[hash].[ext]' },
      metafile: true
    })
  ])

  for (const result of [clientResult, viewsResult]) {
    if (!result.success) {
      throw new AggregateError(result.logs, 'Browser asset build failed')
    }
  }

  const inputs = new Set([
    ...Object.keys(clientResult.metafile?.inputs ?? {}),
    ...Object.keys(viewsResult.metafile?.inputs ?? {})
  ])

  for (const input of inputs) {
    const file = resolve(input)

    if (!file.includes('/node_modules/') && watchFilePattern.test(file)) {
      await import(file, { with: { type: 'text' } })
    }
  }
}
