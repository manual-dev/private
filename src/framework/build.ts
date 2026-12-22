import { Document, viewModules } from './view-modules.ts'

import path from 'node:path'

const frameworkDirectory = import.meta.dir
const rootDirectory = path.resolve(frameworkDirectory, '../..')
const defaultStaticDir = path.join(
  rootDirectory,
  'node_modules/.cache/dforum/static'
)

export async function buildBrowserAssets(
  staticDir = defaultStaticDir
): Promise<string> {
  const clientEntry = path.join(frameworkDirectory, 'client/index.ts')
  const entryToView = new Map<string, (typeof viewModules)[string]['default']>()
  const entrypoints = [clientEntry]

  await Promise.all(
    Object.entries(viewModules).map(async ([file, module]) => {
      const viewDir = path.dirname(
        path.resolve(frameworkDirectory, file)
      )

      for (const candidate of ['browser.ts', 'style.css']) {
        const entry = path.join(viewDir, candidate)

        if (await Bun.file(entry).exists()) {
          entrypoints.push(entry)
          entryToView.set(entry, module.default)
        }
      }
    })
  )

  const result = await Bun.build({
    entrypoints,
    target: 'browser',
    format: 'esm',
    minify: true,
    sourcemap: 'external',
    splitting: false,
    publicPath: '/static',
    naming: { entry: '[hash].[ext]', asset: '[hash].[ext]' },
    outdir: staticDir,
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

    const entry = path.resolve(rootDirectory, meta.entryPoint)
    const href = `/static/${path.basename(outFile)}`

    if (entry === clientEntry) {
      Document.frameworkScript = href
      continue
    }

    const view = entryToView.get(entry)

    if (!view) {
      continue
    }

    if (outFile.endsWith('.js')) {
      view.browserScript = href
    } else if (outFile.endsWith('.css')) {
      view.stylesheet = href
    }
  }

  return staticDir
}
