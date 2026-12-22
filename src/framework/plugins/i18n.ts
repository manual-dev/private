import { compileCatalog } from '@inlang/paraglide-js'
import messageFormat from '@inlang/plugin-message-format'
import * as fs from 'node:fs'
import path from 'node:path'

import type { BundleNested, ProjectSettings } from '@inlang/sdk'

const baseLocale = 'en'
const baseMessageGlob = new Bun.Glob('**/messages.json')
const translationGlob = new Bun.Glob('**/*.json')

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
  const files: { locale: string; content: Buffer }[] = []

  for (const relativeFile of [...baseMessageGlob.scanSync(viewsDir)].sort()) {
    const fullPath = path.resolve(viewsDir, relativeFile)

    files.push({
      locale: baseLocale,
      content: fs.readFileSync(fullPath)
    })
    await import(fullPath, { with: { type: 'text' } })
  }

  if (fs.existsSync(messagesDir)) {
    for (const relativeFile of [
      ...translationGlob.scanSync(messagesDir)
    ].sort()) {
      const fullPath = path.resolve(messagesDir, relativeFile)
      const locale = new Intl.Locale(
        path.basename(relativeFile, '.json')
      ).toString()

      locales.add(locale)
      files.push({
        locale,
        content: fs.readFileSync(fullPath)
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
  const output = await compileCatalog({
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
