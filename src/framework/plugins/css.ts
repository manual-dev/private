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
const defaultSenseDir = path.resolve(import.meta.dir, '../sense')

function isInsideAny(
  file: string,
  roots: readonly string[]
): boolean {
  for (const root of roots) {
    const rel = path.relative(root, file)

    if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
      return true
    }
  }

  return false
}

function isGlobalSenseCss(file: string, senseRoot: string): boolean {
  const rel = path.relative(senseRoot, file).replaceAll('\\', '/')

  return (
    rel === 'layers.css' ||
    rel === 'tokens.css' ||
    rel.startsWith('themes/')
  )
}

export function createCssPlugin(
  dirs: string | readonly string[] = [
    defaultViewsDir,
    defaultSenseDir
  ]
): Bun.BunPlugin {
  const roots = (Array.isArray(dirs) ? dirs : [dirs]).map((dir) =>
    path.resolve(dir)
  )
  const senseRoot = path.resolve(defaultSenseDir)

  return {
    name: 'css-modules',
    setup(build) {
      build.onResolve({ filter: cssFilePattern }, (args) => {
        if (args.path.endsWith(cssModuleSuffix)) {
          return undefined
        }

        const base =
          args.resolveDir ||
          (args.importer
            ? path.dirname(args.importer)
            : process.cwd())
        const resolved = path.resolve(base, args.path)

        if (
          !isInsideAny(resolved, roots) ||
          isGlobalSenseCss(resolved, senseRoot) ||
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
