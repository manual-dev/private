import path from 'node:path'

const viewIndexPattern = /[\\/]index\.tsx$/
const exportDefaultFunctionPattern =
  /^export\s+default\s+(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/m
const exportDefaultPattern = /^export\s+default\s+/m
const defaultViewsDir = path.resolve(import.meta.dir, '../../app/views')

export interface ViewAssetsPluginOptions {
  viewsDir?: string
}

export interface DiscoveredViewAssets {
  stylesheet?: string
  browserScript?: string
}

export function transformViewModule(
  source: string,
  assets: DiscoveredViewAssets
): string {
  if (!assets.stylesheet && !assets.browserScript) {
    return source
  }

  const assetLiteral = JSON.stringify(assets)
  const namedMatch = exportDefaultFunctionPattern.exec(source)

  if (namedMatch) {
    const viewName = namedMatch[1]
    const updated = source.replace(
      exportDefaultFunctionPattern,
      (full) => full.replace(exportDefaultPattern, '')
    )

    return [
      updated,
      `${viewName}.__assets = ${assetLiteral}`,
      `export default ${viewName}`,
      ''
    ].join('\n')
  }

  if (!exportDefaultPattern.test(source)) {
    return source
  }

  const updated = source.replace(
    exportDefaultPattern,
    'const __view = '
  )

  return [
    updated,
    `__view.__assets = ${assetLiteral}`,
    'export default __view',
    ''
  ].join('\n')
}

export async function discoverViewAssets(
  viewsDir: string,
  viewFile: string
): Promise<DiscoveredViewAssets> {
  const viewDir = path.dirname(viewFile)
  const relDir = path.relative(viewsDir, viewDir).replaceAll('\\', '/')

  if (!relDir || relDir.startsWith('..') || path.isAbsolute(relDir)) {
    return {}
  }

  const [hasStyle, hasBrowser] = await Promise.all([
    Bun.file(path.join(viewDir, 'style.css')).exists(),
    Bun.file(path.join(viewDir, 'browser.ts')).exists()
  ])

  return {
    ...(hasStyle ? { stylesheet: `/static/${relDir}/style.css` } : {}),
    ...(hasBrowser
      ? { browserScript: `/static/${relDir}/browser.js` }
      : {})
  }
}

export function createViewAssetsPlugin({
  viewsDir = defaultViewsDir
}: ViewAssetsPluginOptions = {}): Bun.BunPlugin {
  const resolvedViewsDir = path.resolve(viewsDir)

  return {
    name: 'view-assets',
    setup(build) {
      build.onLoad({ filter: viewIndexPattern }, async (args) => {
        const assets = await discoverViewAssets(
          resolvedViewsDir,
          args.path
        )

        if (!assets.stylesheet && !assets.browserScript) {
          return undefined
        }

        const source = await Bun.file(args.path).text()

        return {
          contents: transformViewModule(source, assets),
          loader: 'tsx'
        }
      })
    }
  }
}

export const viewAssetsPlugin = createViewAssetsPlugin()
