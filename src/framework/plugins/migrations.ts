import { scanFiles, trackWatchFiles } from './watch.ts'

import path from 'node:path'

import type { Migration } from '../types.ts'

const virtualMigrationsPattern = /^virtual:migrations$/
const anyPathPattern = /.*/
const defaultMigrationsDir = path.resolve(
  import.meta.dir,
  '../../app/migrations'
)

export interface MigrationsPluginOptions {
  migrationsDir?: string
  trackWatch?: boolean
}

export async function loadMigrations(
  migrationsDir: string
): Promise<Migration[]> {
  const resolvedDir = path.resolve(migrationsDir)

  let files: string[]

  try {
    files = scanFiles(resolvedDir, '*.sql')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return []
    }

    throw error
  }

  for (const [index, file] of files.entries()) {
    const prefix = String(index + 1).padStart(3, '0')

    if (!file.startsWith(`${prefix}-`)) {
      throw new Error(
        `Expected migration ${prefix}-*.sql, found ${file}.`
      )
    }
  }

  return Promise.all(
    files.map(async (file) => ({
      file,
      sql: await Bun.file(path.join(resolvedDir, file)).text()
    }))
  )
}

export function createMigrationsPlugin({
  migrationsDir = defaultMigrationsDir,
  trackWatch = false
}: MigrationsPluginOptions = {}): Bun.BunPlugin {
  return {
    name: 'migrations',
    setup(build) {
      build.onResolve({ filter: virtualMigrationsPattern }, () => ({
        path: 'virtual:migrations',
        namespace: 'virtual-migrations'
      }))

      build.onLoad(
        { filter: anyPathPattern, namespace: 'virtual-migrations' },
        async () => {
          const migrations = await loadMigrations(migrationsDir)

          if (trackWatch && migrations.length) {
            await trackWatchFiles(
              migrations.map(({ file }) =>
                path.join(path.resolve(migrationsDir), file)
              )
            )
          }

          return {
            contents: `export default ${JSON.stringify(migrations)}`,
            loader: 'js'
          }
        }
      )
    }
  }
}

export const migrationsPlugin = createMigrationsPlugin({
  trackWatch: true
})
