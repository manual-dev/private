import { existsSync } from 'node:fs'
import path from 'node:path'

const cssFilePattern = /\.css$/
const cssModulePattern = /\.module\.css$/
const cssModuleNamespace = 'css-module'
const cssModuleSuffix = '.module.css'
const defaultViewsDir = path.resolve(
  import.meta.dir,
  '../../app/views'
)

export function createCssPlugin(
  viewsDir = defaultViewsDir
): Bun.BunPlugin {
  const root = path.resolve(viewsDir)

  return {
    name: 'css-modules',
    setup(build) {
      build.onResolve({ filter: cssFilePattern }, (args) => {
        if (args.path.endsWith(cssModuleSuffix)) {
          return undefined
        }

        const base =
          args.resolveDir ||
          (args.importer ? path.dirname(args.importer) : process.cwd())
        const resolved = path.resolve(base, args.path)
        const rel = path.relative(root, resolved)

        if (
          rel.startsWith('..') ||
          path.isAbsolute(rel) ||
          !existsSync(resolved)
        ) {
          return undefined
        }

        return {
          path: `${resolved.slice(0, -4)}${cssModuleSuffix}`,
          namespace: cssModuleNamespace
        }
      })

      build.onLoad(
        { filter: cssModulePattern, namespace: cssModuleNamespace },
        async ({ path: file }) => {
          const sourceFile = `${file.slice(0, -cssModuleSuffix.length)}.css`

          return {
            contents: await Bun.file(sourceFile).text(),
            loader: 'css'
          }
        }
      )
    }
  }
}

export const cssPlugin = createCssPlugin()
