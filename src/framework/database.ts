import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

export let db: Database | undefined

export function getDb(): Database {
  if (!db) {
    throw new Error('Database has not been opened.')
  }

  return db
}

export function openDatabase(
  file = path.resolve('data/app.sqlite')
): Database {
  if (file !== ':memory:') {
    mkdirSync(path.dirname(file), { recursive: true })
  }

  db?.close()
  db = new Database(file, { create: true })
  db.run('PRAGMA journal_mode = WAL')
  db.run('PRAGMA foreign_keys = ON')
  db.run('PRAGMA busy_timeout = 5000')
  db.run('PRAGMA synchronous = NORMAL')

  return db
}

export function closeDatabase(): void {
  db?.close()
  db = undefined
}
