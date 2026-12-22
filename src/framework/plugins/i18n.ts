import { compileCatalog } from '@inlang/paraglide-js'
import messageFormat from '@inlang/plugin-message-format'
import path from 'node:path'

import type { BundleNested, ProjectSettings } from '@inlang/sdk'

const baseLocale = 'en'
const scopeSeparator = '__'
const nonAlphanumericPattern = /[^a-zA-Z0-9]/g
const messagesImportPattern = /^\.\.?\/(?:.*\/)?messages$/
const virtualI18nPattern = /^virtual:i18n$/
const anyPathPattern = /.*/
const defaultRootDir = path.resolve(import.meta.dir, '../../..')
const defaultViewsDir = path.join(defaultRootDir, 'src/app/views')
const defaultMessagesDir = path.join(defaultRootDir, 'src/app/messages')
const defaultOutDir = path.join(defaultRootDir, 'dist/i18n')

function scopePrefix(scope: string): string {
  return `${scope.replaceAll(nonAlphanumericPattern, '_')}${scopeSeparator}`
}

function namespaceEntries(
  raw: Record<string, unknown>,
  scope: string,
  keysByScope: Map<string, Set<string>>
): Record<string, unknown> {
  const prefix = scopePrefix(scope)
  const keys = keysByScope.get(scope) ?? new Set<string>()
  const namespaced = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => {
      keys.add(key)

      return [`${prefix}${key}`, value]
    })
  )

  keysByScope.set(scope, keys)

  return namespaced
}

function toPosixImport(fromFile: string, toFile: string): string {
  const relative = path.posix.relative(path.posix.dirname(fromFile), toFile)

  return relative.startsWith('.') ? relative : `./${relative}`
}

export function renderViewModule(
  scope: string,
  keys: Iterable<string>,
  messagesPath: string
): string {
  const prefix = scopePrefix(scope)
  const sorted = [...keys].sort()
  const aliases = sorted
    .map((key) => `${JSON.stringify(`${prefix}${key}`)} as ${key}`)
    .join(', ')
  const exports = sorted.join(', ')

  return `import { ${aliases} } from ${JSON.stringify(messagesPath)}
export { ${exports} }
export default { ${exports} }
`
}

function renderViewDeclaration(
  scope: string,
  keys: Iterable<string>,
  messagesPath: string
): string {
  const prefix = scopePrefix(scope)
  const sorted = [...keys].sort()
  const reexports = sorted
    .map((key) => `${JSON.stringify(`${prefix}${key}`)} as ${key}`)
    .join(', ')
  const props = sorted
    .map((key) => `  ${key}: typeof all[${JSON.stringify(`${prefix}${key}`)}]`)
    .join('\n')

  return `import type * as all from '${messagesPath}'
export { ${reexports} } from '${messagesPath}'
declare const messages: {
${props}
}
export default messages
`
}

function nestBundles(
  imported: Awaited<ReturnType<typeof messageFormat.importFiles>>
): BundleNested[] {
  const variantsByMessage = Map.groupBy(
    imported.variants.map((variant, index) => {
      const messageId = `${variant.messageBundleId}\0${variant.messageLocale}`

      return {
        id: variant.id ?? `${messageId}\0${index}`,
        message_id: messageId,
        matches: variant.matches ?? [],
        pattern: variant.pattern
      }
    }),
    (variant) => variant.message_id
  )

  const messagesByBundle = Map.groupBy(
    imported.messages.map((message, index) => {
      const key = `${message.bundleId}\0${message.locale}`

      return {
        id: message.id ?? `${key}\0${index}`,
        bundle_id: message.bundleId,
        locale: message.locale,
        selectors: message.selectors ?? [],
        variants: variantsByMessage.get(key) ?? []
      }
    }),
    (message) => message.bundle_id
  )

  return imported.bundles.map((bundle) => ({
    id: bundle.id,
    declarations: bundle.declarations ?? [],
    messages: messagesByBundle.get(bundle.id) ?? []
  }))
}

interface CatalogFile {
  locale: string
  content: Uint8Array
}

interface CatalogBatch {
  files: CatalogFile[]
  watched: string[]
  locales: string[]
}

export interface BuildMessagesOptions {
  viewsDir: string
  messagesDir: string
  outDir: string
}

async function scanCatalog(
  directory: string,
  pattern: string,
  keysByScope: Map<string, Set<string>>,
  localeFor: (file: string) => string
): Promise<CatalogBatch> {
  const encoder = new TextEncoder()
  let matches: string[]

  try {
    matches = [...new Bun.Glob(pattern).scanSync(directory)].sort()
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { files: [], watched: [], locales: [] }
    }

    throw error
  }

  const files: CatalogFile[] = []
  const watched: string[] = []
  const locales: string[] = []

  for (const relativeFile of matches) {
    const fullPath = path.resolve(directory, relativeFile)
    const scope = path.posix.dirname(relativeFile.replaceAll('\\', '/'))
    const locale = localeFor(relativeFile)
    const raw = (await Bun.file(fullPath).json()) as Record<string, unknown>

    locales.push(locale)
    watched.push(fullPath)
    files.push({
      locale,
      content: encoder.encode(
        JSON.stringify(namespaceEntries(raw, scope, keysByScope))
      )
    })
  }

  return { files, watched, locales }
}

export async function buildMessages({
  viewsDir,
  messagesDir,
  outDir
}: BuildMessagesOptions): Promise<void> {
  const keysByScope = new Map<string, Set<string>>()
  const [base, translations] = await Promise.all([
    scanCatalog(viewsDir, '**/messages.json', keysByScope, () => baseLocale),
    scanCatalog(messagesDir, '**/*.json', keysByScope, (file) =>
      new Intl.Locale(path.basename(file, '.json')).toString()
    )
  ])

  for (const file of [...base.watched, ...translations.watched]) {
    await import(file, { with: { type: 'text' } })
  }

  const settings: ProjectSettings = {
    baseLocale,
    locales: [...new Set([baseLocale, ...translations.locales])],
    modules: []
  }

  const imported = await messageFormat.importFiles({
    files: [...base.files, ...translations.files],
    settings
  })
  const compiled = await compileCatalog({
    catalog: { settings, bundles: nestBundles(imported) },
    compilerOptions: {
      outputStructure: 'locale-modules',
      emitTsDeclarations: true,
      emitGitIgnore: false,
      emitPrettierIgnore: false,
      emitReadme: false,
      includeEslintDisableComment: false,
      cookieName: 'dforum-locale',
      strategy: ['cookie', 'baseLocale']
    }
  })

  const declarations = Object.fromEntries(
    [...keysByScope].map(([scope, keys]) => {
      const typePath = `types/src/app/views/${scope}/messages.d.ts`

      return [
        typePath,
        renderViewDeclaration(scope, keys, toPosixImport(typePath, 'messages.js'))
      ]
    })
  )

  await Promise.all(
    Object.entries({ ...compiled, ...declarations }).map(async ([rel, content]) => {
      const target = path.join(outDir, rel)
      const file = Bun.file(target)

      if (!(await file.exists()) || (await file.text()) !== content) {
        await Bun.write(target, content)
      }
    })
  )
}

export interface I18nPluginOptions {
  viewsDir?: string
  outDir?: string
}

export function createI18nPlugin({
  viewsDir = defaultViewsDir,
  outDir = defaultOutDir
}: I18nPluginOptions = {}): Bun.BunPlugin {
  const resolvedViewsDir = path.resolve(viewsDir)
  const resolvedOutDir = path.resolve(outDir)
  const runtimePath = path.join(resolvedOutDir, 'runtime.js')
  const messagesPath = path.join(resolvedOutDir, 'messages.js')

  return {
    name: 'i18n',
    setup(build) {
      build.onResolve({ filter: virtualI18nPattern }, () => ({
        path: runtimePath
      }))

      build.onResolve({ filter: messagesImportPattern }, (args) => {
        if (!args.importer) {
          return null
        }

        const importerDir = path.dirname(path.resolve(args.importer))
        const targetDir = path.dirname(path.resolve(importerDir, args.path))
        const rel = path.relative(resolvedViewsDir, targetDir).replaceAll('\\', '/')

        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
          return null
        }

        return { path: rel, namespace: 'view-messages' }
      })

      build.onLoad(
        { filter: anyPathPattern, namespace: 'view-messages' },
        async ({ path: scope }) => {
          const raw = (await Bun.file(
            path.join(resolvedViewsDir, scope, 'messages.json')
          ).json()) as Record<string, unknown>

          return {
            contents: renderViewModule(scope, Object.keys(raw), messagesPath),
            loader: 'js'
          }
        }
      )
    }
  }
}

export const i18nPlugin = createI18nPlugin()

if (import.meta.main) {
  await buildMessages({
    viewsDir: defaultViewsDir,
    messagesDir: defaultMessagesDir,
    outDir: defaultOutDir
  })
}
