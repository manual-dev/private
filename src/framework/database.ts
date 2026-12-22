import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import defaultMigrations from 'virtual:migrations'

export interface Migration {
  file: string
  sql: string
}

export interface OpenDatabaseOptions {
  file?: string
  migrations?: readonly Migration[]
}

export let db: Database | undefined

export function getDb(): Database {
  if (!db) {
    throw new Error('Database has not been opened.')
  }

  return db
}

function initializeDatabase(
  database: Database,
  migrations: readonly Migration[]
): void {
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
    for (const { file, sql } of pending) {
      try {
        database.run(sql)
      } catch (cause) {
        throw new Error(`Migration ${file} failed`, { cause })
      }
    }

    database.run(`PRAGMA user_version = ${migrations.length}`)
  })

  apply.immediate()
}

export function openDatabase({
  file = path.resolve('data/app.sqlite'),
  migrations = defaultMigrations
}: OpenDatabaseOptions = {}): Database {
  if (file !== ':memory:') {
    mkdirSync(path.dirname(file), { recursive: true })
  }

  db?.close()
  db = new Database(file, { create: true })

  try {
    db.run('PRAGMA journal_mode = WAL')
    db.run('PRAGMA foreign_keys = ON')
    initializeDatabase(db, migrations)
  } catch (error) {
    db.close()
    db = undefined
    throw error
  }

  return db
}

export function closeDatabase(): void {
  db?.close()
  db = undefined
}
