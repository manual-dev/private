import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

import type { OpenDatabaseOptions } from './types.ts'

export let db: Database | undefined

export function getDb(): Database {
  if (!db) {
    throw new Error('Database has not been opened.')
  }

  return db
}

function migrationFiles(directory: string): string[] {
  let files: string[]

  try {
    files = [...new Bun.Glob('*.sql').scanSync(directory)].sort()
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

  return files
}

async function initializeDatabase(
  database: Database,
  app: string
): Promise<void> {
  const directory = path.join(app, 'migrations')
  const files = migrationFiles(directory)
  const row = database.query('PRAGMA user_version').get() as {
    user_version: number
  }
  const version = Number(row.user_version)

  if (version > files.length) {
    throw new Error(
      `Database version ${version} is ahead of the available migrations.`
    )
  }

  const pending = files.slice(version)

  if (!pending.length) {
    return
  }

  const scripts = await Promise.all(
    pending.map(async (file) => ({
      file,
      sql: await Bun.file(path.join(directory, file)).text()
    }))
  )

  const apply = database.transaction(() => {
    for (const { file, sql } of scripts) {
      try {
        database.run(sql)
      } catch (cause) {
        throw new Error(`Migration ${file} failed`, { cause })
      }
    }

    database.run(`PRAGMA user_version = ${files.length}`)
  })

  apply.immediate()
}

export async function openDatabase({
  app = path.resolve('src/app'),
  file = path.resolve('data/app.sqlite')
}: OpenDatabaseOptions = {}): Promise<Database> {
  if (file !== ':memory:') {
    mkdirSync(path.dirname(file), { recursive: true })
  }

  db?.close()
  db = new Database(file, { create: true })

  try {
    db.run('PRAGMA journal_mode = WAL')
    db.run('PRAGMA foreign_keys = ON')
    await initializeDatabase(db, app)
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
