import { scanFiles } from './shared.ts'

import path from 'node:path'

export interface Migration {
  file: string
  sql: string
}

export interface RunMigrationsOptions {
  url?: string
  migrationsDir?: string
  watch?: boolean
}

interface RqliteErrorV2 {
  message?: string
}

interface RqliteQueryResult {
  values?: unknown[][]
  error?: string
  error_v2?: RqliteErrorV2
}

interface RqliteExecuteResult {
  error?: string
  error_v2?: RqliteErrorV2
}

const trailingSlashPattern = /\/+$/
const defaultMigrationsDir = path.resolve(
  import.meta.dir,
  '../../app/migrations'
)

function normalizeUrl(url: string): string {
  return url.replace(trailingSlashPattern, '')
}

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

async function readUserVersion(baseUrl: string): Promise<number> {
  const response = await fetch(
    `${baseUrl}/db/query?q=PRAGMA+user_version`,
    { signal: AbortSignal.timeout(15_000) }
  )

  if (!response.ok) {
    throw new Error(
      `Failed to read PRAGMA user_version (HTTP ${response.status})`
    )
  }

  const body = (await response.json()) as {
    results?: RqliteQueryResult[]
    error?: string
    error_v2?: RqliteErrorV2
  }
  const errorMessage =
    body.error_v2?.message ||
    body.error ||
    body.results?.[0]?.error_v2?.message ||
    body.results?.[0]?.error

  if (errorMessage) {
    throw new Error(
      `Failed to read PRAGMA user_version: ${errorMessage}`
    )
  }

  return Number(body.results?.[0]?.values?.[0]?.[0] ?? 0)
}

export async function runMigrations({
  url = Bun.env.RQLITE_URL || 'http://127.0.0.1:4001',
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

  const baseUrl = normalizeUrl(url)
  const version = await readUserVersion(baseUrl)

  if (version > migrations.length) {
    throw new Error(
      `Database version ${version} is ahead of the available migrations.`
    )
  }

  const pending = migrations.slice(version)

  if (!pending.length) {
    return
  }

  const statements = [
    ...pending.map((migration) => migration.sql),
    `PRAGMA user_version = ${migrations.length}`
  ]
  const response = await fetch(`${baseUrl}/db/execute?transaction`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(statements),
    signal: AbortSignal.timeout(15_000)
  })

  if (!response.ok) {
    throw new Error(
      `Migrations request failed (HTTP ${response.status})`
    )
  }

  const body = (await response.json()) as {
    results?: RqliteExecuteResult[]
    error?: string
    error_v2?: RqliteErrorV2
  }
  const topError = body.error_v2?.message || body.error

  if (topError) {
    throw new Error(`Migrations failed: ${topError}`)
  }

  for (const [index, entry] of (body.results ?? []).entries()) {
    const errorMessage = entry.error_v2?.message || entry.error

    if (!errorMessage) {
      continue
    }

    const migration = pending[index]

    throw new Error(
      migration
        ? `Migration ${migration.file} failed: ${errorMessage}`
        : `Failed to update PRAGMA user_version: ${errorMessage}`
    )
  }
}
