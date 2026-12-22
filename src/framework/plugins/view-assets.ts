import path from 'node:path'

import type { ViewAssets } from '../jsx.ts'

const viewIndexPattern = /[\\/]index\.tsx$/
const namedDefaultPattern =
  /^export\s+default\s+(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/m
const defaultExportPattern = /^export\s+default\s+/m
const defaultViewsDir = path.resolve(import.meta.dir, '../../app/views')

export function attachViewAssets(
  source: string,
  assets: ViewAssets
): string {
  if (!assets.stylesheet && !assets.browserScript) {
    return source
  }

  const literal = JSON.stringify(assets)
  const named = namedDefaultPattern.exec(source)

  if (named) {
    const updated = source.replace(namedDefaultPattern, (m) =>
      m.replace(defaultExportPattern, '')
    )

    return `${updated}\n${named[1]}.__assets = ${literal}\nexport default ${named[1]}\n`
  }

  if (!defaultExportPattern.test(source)) {
    return source
  }

  return `${source.replace(defaultExportPattern, 'const __view = ')}\n__view.__assets = ${literal}\nexport default __view\n`
}

export function createViewAssetsPlugin(
  viewsDir = defaultViewsDir
): Bun.BunPlugin {
  const root = path.resolve(viewsDir)

  return {
    name: 'view-assets',
    setup(build) {
      build.onLoad({ filter: viewIndexPattern }, async ({ path: file }) => {
        const dir = path.dirname(file)
        const rel = path.relative(root, dir).replaceAll('\\', '/')

        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
          return undefined
        }

        const [css, js] = await Promise.all([
          Bun.file(path.join(dir, 'style.css')).exists(),
          Bun.file(path.join(dir, 'browser.ts')).exists()
        ])

        if (!css && !js) {
          return undefined
        }

        const assets = {
          ...(css ? { stylesheet: `/static/${rel}/style.css` } : {}),
          ...(js ? { browserScript: `/static/${rel}/browser.js` } : {})
        }

        return {
          contents: attachViewAssets(await Bun.file(file).text(), assets),
          loader: 'tsx'
        }
      })
    }
  }
}

export const viewAssetsPlugin = createViewAssetsPlugin()
