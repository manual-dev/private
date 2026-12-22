import { compileCatalog } from '@inlang/paraglide-js'
import messageFormat from '@inlang/plugin-message-format'
import { existsSync } from 'node:fs'
import path from 'node:path'

import type { BundleNested, ProjectSettings } from '@inlang/sdk'

const baseLocale = 'en'
const scopeSeparator = '__'
const nonAlphanumericPattern = /[^a-zA-Z0-9]/g
const messagesImportPattern = /^\.\.?\/(?:.*\/)?messages$/
const virtualI18nPattern = /^virtual:i18n$/
const defaultRootDir = path.resolve(import.meta.dir, '../../..')
const defaultViewsDir = path.join(defaultRootDir, 'src/app/views')
const defaultMessagesDir = path.join(
  defaultRootDir,
  'src/app/messages'
)
const defaultOutDir = path.join(defaultRootDir, 'dist/i18n')

function scopeToId(scope: string): string {
  return scope.replaceAll(nonAlphanumericPattern, '_')
}

function namespaceEntries(
  raw: Record<string, unknown>,
  scope: string,
  keysByScope: Map<string, Set<string>>
): Record<string, unknown> {
  const scopePrefix = scopeToId(scope)
  const keys = keysByScope.get(scope) ?? new Set<string>()
  const namespaced: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(raw)) {
    keys.add(key)
    namespaced[`${scopePrefix}${scopeSeparator}${key}`] = value
  }

  keysByScope.set(scope, keys)

  return namespaced
}

function toPosixSpecifier(fromFile: string, toFile: string): string {
  const relative = path.posix.relative(
    path.posix.dirname(fromFile),
    toFile
  )

  return relative.startsWith('.') ? relative : `./${relative}`
}

function buildViewBarrels(
  keysByScope: Map<string, Set<string>>
): Record<string, string> {
  const barrels: Record<string, string> = {}

  for (const [scope, keys] of keysByScope) {
    const scopePrefix = scopeToId(scope)
    const sortedKeys = [...keys].sort()
    const modulePath = `views/${scope}.js`
    const typePath = `types/src/app/views/${scope}/messages.d.ts`

    const jsSpecifier = toPosixSpecifier(modulePath, 'messages.js')
    const jsImports = sortedKeys
      .map(
        (key) =>
          `  ${JSON.stringify(`${scopePrefix}${scopeSeparator}${key}`)} as ${key}`
      )
      .join(',\n')
    const jsObjectEntries = sortedKeys
      .map((key) => `  ${key}`)
      .join(',\n')

    barrels[modulePath] = [
      'import {',
      jsImports,
      `} from '${jsSpecifier}'`,
      '',
      'export {',
      jsObjectEntries,
      '}',
      '',
      'export default {',
      jsObjectEntries,
      '}',
      ''
    ].join('\n')

    const dtsSpecifier = toPosixSpecifier(typePath, 'messages.js')
    const dtsExports = sortedKeys
      .map(
        (key) =>
          `  ${JSON.stringify(`${scopePrefix}${scopeSeparator}${key}`)} as ${key}`
      )
      .join(',\n')
    const dtsProps = sortedKeys
      .map(
        (key) =>
          `  ${key}: typeof __messages[${JSON.stringify(`${scopePrefix}${scopeSeparator}${key}`)}]`
      )
      .join(';\n')

    barrels[typePath] = [
      `import type * as __messages from '${dtsSpecifier}'`,
      '',
      'export {',
      dtsExports,
      `} from '${dtsSpecifier}'`,
      '',
      'declare const messages: {',
      dtsProps,
      '}',
      '',
      'export default messages',
      ''
    ].join('\n')
  }

  return barrels
}

function assembleBundles(
  imported: Awaited<ReturnType<typeof messageFormat.importFiles>>
): BundleNested[] {
  const variantsByMessage = new Map<
    string,
    BundleNested['messages'][number]['variants']
  >()

  for (const [index, variant] of imported.variants.entries()) {
    const key = `${variant.messageBundleId}\0${variant.messageLocale}`
    const list = variantsByMessage.get(key) ?? []

    list.push({
      id: variant.id ?? `${key}\0${index}`,
      message_id: key,
      matches: variant.matches ?? [],
      pattern: variant.pattern
    })
    variantsByMessage.set(key, list)
  }

  const messagesByBundle = new Map<
    string,
    BundleNested['messages']
  >()

  for (const [index, message] of imported.messages.entries()) {
    const key = `${message.bundleId}\0${message.locale}`
    const list = messagesByBundle.get(message.bundleId) ?? []

    list.push({
      id: message.id ?? `${key}\0${index}`,
      bundle_id: message.bundleId,
      locale: message.locale,
      selectors: message.selectors ?? [],
      variants: variantsByMessage.get(key) ?? []
    })
    messagesByBundle.set(message.bundleId, list)
  }

  return imported.bundles.map((bundle) => ({
    id: bundle.id,
    declarations: bundle.declarations ?? [],
    messages: messagesByBundle.get(bundle.id) ?? []
  }))
}

export async function buildMessages({
  viewsDir,
  messagesDir,
  outDir
}: {
  viewsDir: string
  messagesDir: string
  outDir: string
}): Promise<void> {
  const locales = new Set<string>([baseLocale])
  const keysByScope = new Map<string, Set<string>>()
  const files: { locale: string; content: Uint8Array }[] = []
  const watchedFiles: string[] = []
  const encoder = new TextEncoder()

  for (const relativeFile of [...new Bun.Glob('**/messages.json').scanSync(viewsDir)].sort()) {
    const fullPath = path.resolve(viewsDir, relativeFile)
    const scope = path.posix.dirname(relativeFile.replaceAll('\\', '/'))
    const raw = (await Bun.file(fullPath).json()) as Record<string, unknown>

    files.push({
      locale: baseLocale,
      content: encoder.encode(
        JSON.stringify(namespaceEntries(raw, scope, keysByScope))
      )
    })
    watchedFiles.push(fullPath)
  }

  if (existsSync(messagesDir)) {
    for (const relativeFile of [...new Bun.Glob('**/*.json').scanSync(messagesDir)].sort()) {
      const fullPath = path.resolve(messagesDir, relativeFile)
      const scope = path.posix.dirname(relativeFile.replaceAll('\\', '/'))
      const locale = new Intl.Locale(
        path.basename(relativeFile, '.json')
      ).toString()
      const raw = (await Bun.file(fullPath).json()) as Record<string, unknown>

      locales.add(locale)
      files.push({
        locale,
        content: encoder.encode(
          JSON.stringify(namespaceEntries(raw, scope, keysByScope))
        )
      })
      watchedFiles.push(fullPath)
    }
  }

  for (const file of watchedFiles) {
    await import(file, { with: { type: 'text' } })
  }

  const settings: ProjectSettings = {
    baseLocale,
    locales: [...locales],
    modules: []
  }

  const imported = await messageFormat.importFiles({
    files,
    settings
  })
  const compiled = await compileCatalog({
    catalog: {
      settings,
      bundles: assembleBundles(imported)
    },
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

  const output = {
    ...compiled,
    ...buildViewBarrels(keysByScope)
  }

  await Promise.all(
    Object.entries(output).map(async ([relativePath, content]) => {
      const targetPath = path.join(outDir, relativePath)
      const targetFile = Bun.file(targetPath)
      const existing = (await targetFile.exists())
        ? await targetFile.text()
        : undefined

      if (existing !== content) {
        await Bun.write(targetPath, content)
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
  const resolvedCompiledViewsDir = path.join(resolvedOutDir, 'views')
  const runtimePath = path.join(resolvedOutDir, 'runtime.js')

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
        const targetViewDir = path.dirname(
          path.resolve(importerDir, args.path)
        )
        const rel = path
          .relative(resolvedViewsDir, targetViewDir)
          .replaceAll('\\', '/')

        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
          return null
        }

        const compiledPath = path.join(
          resolvedCompiledViewsDir,
          `${rel}.js`
        )

        if (!existsSync(compiledPath)) {
          return null
        }

        return { path: compiledPath }
      })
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
