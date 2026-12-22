import { compileCatalog } from '@inlang/paraglide-js'
import messageFormat from '@inlang/plugin-message-format'
import * as fs from 'node:fs'
import path from 'node:path'

import type { BundleNested, ProjectSettings } from '@inlang/sdk'

const baseLocale = 'en'
const baseMessageGlob = new Bun.Glob('**/messages.json')
const translationGlob = new Bun.Glob('**/*.json')
const scopeSeparator = '__'
const nonAlphanumericPattern = /[^a-zA-Z0-9]/g
const messagesImportPattern = /^\.\.?\/(?:.*\/)?messages$/
const defaultRootDir = path.resolve(import.meta.dir, '../../..')
const defaultViewsDir = path.join(defaultRootDir, 'src/app/views')
const defaultMessagesDir = path.join(
  defaultRootDir,
  'src/app/messages'
)
const defaultOutDir = path.join(defaultRootDir, 'dist/i18n')
const defaultCompiledViewsDir = path.join(defaultOutDir, 'views')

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
  const files: { locale: string; content: Buffer }[] = []

  for (const relativeFile of [
    ...baseMessageGlob.scanSync(viewsDir)
  ].sort()) {
    const fullPath = path.resolve(viewsDir, relativeFile)
    const scope = path.posix.dirname(relativeFile.replaceAll('\\', '/'))
    const raw = JSON.parse(
      fs.readFileSync(fullPath, 'utf-8')
    ) as Record<string, unknown>

    files.push({
      locale: baseLocale,
      content: Buffer.from(
        JSON.stringify(namespaceEntries(raw, scope, keysByScope))
      )
    })
    await import(fullPath, { with: { type: 'text' } })
  }

  if (fs.existsSync(messagesDir)) {
    for (const relativeFile of [
      ...translationGlob.scanSync(messagesDir)
    ].sort()) {
      const fullPath = path.resolve(messagesDir, relativeFile)
      const scope = path.posix.dirname(relativeFile.replaceAll('\\', '/'))
      const locale = new Intl.Locale(
        path.basename(relativeFile, '.json')
      ).toString()
      const raw = JSON.parse(
        fs.readFileSync(fullPath, 'utf-8')
      ) as Record<string, unknown>

      locales.add(locale)
      files.push({
        locale,
        content: Buffer.from(
          JSON.stringify(namespaceEntries(raw, scope, keysByScope))
        )
      })
      await import(fullPath, { with: { type: 'text' } })
    }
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

  for (const [relativePath, content] of Object.entries(output)) {
    const targetPath = path.join(outDir, relativePath)
    const existing = fs.existsSync(targetPath)
      ? fs.readFileSync(targetPath, 'utf-8')
      : undefined

    if (existing !== content) {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true })
      fs.writeFileSync(targetPath, content, 'utf-8')
    }
  }
}

export const i18nPlugin: Bun.BunPlugin = {
  name: 'dforum-i18n',
  setup(build) {
    build.onResolve({ filter: messagesImportPattern }, (args) => {
      if (!args.importer) {
        return null
      }

      const importerDir = path.dirname(path.resolve(args.importer))
      const targetViewDir = path.dirname(
        path.resolve(importerDir, args.path)
      )
      const rel = path
        .relative(defaultViewsDir, targetViewDir)
        .replaceAll('\\', '/')

      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
        return null
      }

      const compiledPath = path.join(
        defaultCompiledViewsDir,
        `${rel}.js`
      )

      if (!fs.existsSync(compiledPath)) {
        return null
      }

      return { path: compiledPath }
    })
  }
}

await Bun.plugin(i18nPlugin)

if (import.meta.main) {
  await buildMessages({
    viewsDir: defaultViewsDir,
    messagesDir: defaultMessagesDir,
    outDir: defaultOutDir
  })
}
