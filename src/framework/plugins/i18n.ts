import { relativeViewDir, scanFiles } from './shared.ts'

import path from 'node:path'

const baseLocale = 'en'
const messagesFilePattern = /[\\/]messages\.ts$/
const virtualI18nPattern = /^virtual:i18n$/
const rawMessagesPattern = /\?raw$/
const anyPathPattern = /.*/
const defaultRootDir = path.resolve(import.meta.dir, '../../..')
const defaultViewsDir = path.join(defaultRootDir, 'src/app/views')
const defaultMessagesDir = path.join(
  defaultRootDir,
  'src/app/messages'
)
const i18nRuntimePath = path.join(
  defaultRootDir,
  'src/framework/i18n.ts'
)

export interface BuildMessagesProxyOptions {
  scope: string
  messagesFile: string
  messagesDir: string
  runtimePath?: string
}

export function collectLocales(
  messagesDir = defaultMessagesDir
): string[] {
  const found = new Set<string>([baseLocale])

  for (const rel of scanFiles(messagesDir, '**/*.ts')) {
    found.add(path.basename(rel, '.ts'))
  }

  return [...found].sort()
}

export function buildMessagesProxyModule({
  scope,
  messagesFile,
  messagesDir,
  runtimePath = i18nRuntimePath
}: BuildMessagesProxyOptions): string | undefined {
  const scopeDir = path.join(messagesDir, scope)
  const files = scanFiles(scopeDir, '*.ts')

  if (!files.length) {
    return undefined
  }

  const imports = [
    `import { createMessagesProxy } from ${JSON.stringify(runtimePath)}`,
    `import base from ${JSON.stringify(`${messagesFile}?raw`)}`
  ]
  const entries: string[] = []

  for (const [index, file] of files.entries()) {
    const locale = path.basename(file, '.ts')
    const alias = `L${index}`

    imports.push(
      `import ${alias} from ${JSON.stringify(path.join(scopeDir, file))}`
    )
    entries.push(`  ${JSON.stringify(locale)}: ${alias}`)
  }

  return `${imports.join('\n')}\n\nexport default createMessagesProxy(base, {\n${entries.join(',\n')}\n})\n`
}

export const i18nPlugin: Bun.BunPlugin = {
  name: 'i18n',
  setup(build) {
    build.onResolve({ filter: virtualI18nPattern }, () => ({
      path: 'virtual:i18n',
      namespace: 'virtual-i18n'
    }))

    build.onLoad(
      { filter: anyPathPattern, namespace: 'virtual-i18n' },
      () => ({
        contents: `export const locales = ${JSON.stringify(collectLocales(defaultMessagesDir))}\n`,
        loader: 'js'
      })
    )

    build.onResolve({ filter: rawMessagesPattern }, (args) => ({
      path: args.path.slice(0, -4),
      namespace: 'messages-raw'
    }))

    build.onLoad(
      { filter: anyPathPattern, namespace: 'messages-raw' },
      async ({ path: file }) => ({
        contents: await Bun.file(file).text(),
        loader: 'ts'
      })
    )

    build.onLoad(
      { filter: messagesFilePattern },
      async ({ path: file }) => {
        const scope = relativeViewDir(
          defaultViewsDir,
          path.dirname(file)
        )

        if (!scope) {
          return undefined
        }

        const contents = buildMessagesProxyModule({
          scope,
          messagesFile: file,
          messagesDir: defaultMessagesDir
        })

        return contents ? { contents, loader: 'ts' } : undefined
      }
    )
  }
}
