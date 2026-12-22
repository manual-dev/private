import { scanFiles } from './shared.ts'

import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

export interface Migration {
  file: string
  sql: string
}

export interface RunMigrationsOptions {
  file?: string
  migrationsDir?: string
  watch?: boolean
}

const defaultDbFile = path.resolve('data/app.sqlite')
const defaultMigrationsDir = path.resolve(
  import.meta.dir,
  '../../app/migrations'
)

export async function loadMigrations(
  migrationsDir: string
): Promise<Migration[]> {
  const dir = path.resolve(migrationsDir)
  const files = scanFiles(dir, '*.sql')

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
      sql: await Bun.file(path.join(dir, file)).text()
    }))
  )
}

export async function runMigrations({
  file = defaultDbFile,
  migrationsDir = defaultMigrationsDir,
  watch = false
}: RunMigrationsOptions = {}): Promise<void> {
  const dir = path.resolve(migrationsDir)
  const migrations = await loadMigrations(dir)

  if (watch) {
    for (const migration of migrations) {
      await import(path.join(dir, migration.file), {
        with: { type: 'text' }
      })
    }
  }

  if (file !== ':memory:') {
    mkdirSync(path.dirname(file), { recursive: true })
  }

  const database = new Database(file, { create: true })

  try {
    database.run('PRAGMA journal_mode = WAL')
    database.run('PRAGMA foreign_keys = ON')

    const row = database.query('PRAGMA user_version').get() as {
      user_version: number
    }
    const version = Number(row.user_version)

    if (version > migrations.length) {
      throw new Error(
        `Database version ${version} is ahead of the available migrations.`
      )
    }

    const pending = migrations.slice(version)

    if (!pending.length) {
      return
    }

    const apply = database.transaction(() => {
      for (const migration of pending) {
        try {
          database.run(migration.sql)
        } catch (cause) {
          throw new Error(`Migration ${migration.file} failed`, {
            cause
          })
        }
      }

      database.run(`PRAGMA user_version = ${migrations.length}`)
    })

    apply.immediate()
  } finally {
    database.close()
  }
}
