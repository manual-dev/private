import { scanFiles } from './shared.ts'

import path from 'node:path'

import type { Migration } from '../database.ts'

const virtualMigrationsPattern = /^virtual:migrations$/
const anyPathPattern = /.*/
const defaultMigrationsDir = path.resolve(import.meta.dir, '../../app/migrations')

export async function loadMigrations(migrationsDir: string): Promise<Migration[]> {
  const dir = path.resolve(migrationsDir)
  const files = scanFiles(dir, '*.sql')

  for (const [index, file] of files.entries()) {
    const prefix = String(index + 1).padStart(3, '0')

    if (!file.startsWith(`${prefix}-`)) {
      throw new Error(`Expected migration ${prefix}-*.sql, found ${file}.`)
    }
  }

  return Promise.all(
    files.map(async (file) => ({
      file,
      sql: await Bun.file(path.join(dir, file)).text()
    }))
  )
}

export const migrationsPlugin: Bun.BunPlugin = {
  name: 'migrations',
  setup(build) {
    build.onResolve({ filter: virtualMigrationsPattern }, () => ({
      path: 'virtual:migrations',
      namespace: 'virtual-migrations'
    }))

    build.onLoad({ filter: anyPathPattern, namespace: 'virtual-migrations' }, async () => {
      const migrations = await loadMigrations(defaultMigrationsDir)

      for (const { file } of migrations) {
        await import(path.join(defaultMigrationsDir, file), { with: { type: 'text' } })
      }

      return {
        contents: `export default ${JSON.stringify(migrations)}`,
        loader: 'js'
      }
    })
  }
}
