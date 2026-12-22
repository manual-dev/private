import { existsSync } from 'node:fs'
import path from 'node:path'

const messagesImportPattern = /^\.\.?\/(?:.*\/)?messages$/
const rootDir = path.resolve(import.meta.dir, '../../..')
const viewsDir = path.join(rootDir, 'src/app/views')
const compiledViewsDir = path.join(rootDir, 'dist/i18n/views')

export const messagesPlugin: Bun.BunPlugin = {
  name: 'dforum-messages',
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
        .relative(viewsDir, targetViewDir)
        .replaceAll('\\', '/')

      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
        return null
      }

      const compiledPath = path.join(compiledViewsDir, `${rel}.js`)

      if (!existsSync(compiledPath)) {
        return null
      }

      return { path: compiledPath }
    })
  }
}

await Bun.plugin(messagesPlugin)
