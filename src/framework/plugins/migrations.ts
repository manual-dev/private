import path from 'node:path'

import type { Migration } from '../database.ts'

const virtualMigrationsPattern = /^virtual:migrations$/
const anyPathPattern = /.*/
const defaultMigrationsDir = path.resolve(import.meta.dir, '../../app/migrations')

export async function loadMigrations(migrationsDir: string): Promise<Migration[]> {
  const dir = path.resolve(migrationsDir)
  let files: string[]

  try {
    files = [...new Bun.Glob('*.sql').scanSync(dir)].sort()
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return []
    }

    throw error
  }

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

export function createMigrationsPlugin(
  migrationsDir = defaultMigrationsDir,
  watch = false
): Bun.BunPlugin {
  const dir = path.resolve(migrationsDir)

  return {
    name: 'migrations',
    setup(build) {
      build.onResolve({ filter: virtualMigrationsPattern }, () => ({
        path: 'virtual:migrations',
        namespace: 'virtual-migrations'
      }))

      build.onLoad({ filter: anyPathPattern, namespace: 'virtual-migrations' }, async () => {
        const migrations = await loadMigrations(dir)

        if (watch) {
          for (const { file } of migrations) {
            await import(path.join(dir, file), { with: { type: 'text' } })
          }
        }

        return {
          contents: `export default ${JSON.stringify(migrations)}`,
          loader: 'js'
        }
      })
    }
  }
}

export const migrationsPlugin = createMigrationsPlugin(defaultMigrationsDir, true)
