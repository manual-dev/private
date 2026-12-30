import { getSystemDb } from './system-db.ts'

import path from 'node:path'

const tablesDir = path.resolve(import.meta.dir, '../app/tables')

function schemaSortOrder(relPath: string): [number, string] {
  if (relPath === '00_access.surql' || relPath === '01_analyzers.surql') {
    return [0, relPath]
  }
  if (relPath.startsWith('core/')) {
    return [1, relPath]
  }
  if (relPath.startsWith('admin/')) {
    return [2, relPath]
  }
  if (relPath.startsWith('relations/')) {
    return [4, relPath]
  }
  return [3, relPath]
}

export async function listSchemaFiles(): Promise<string[]> {
  const glob = new Bun.Glob('**/*.surql')
  const files: string[] = []
  for await (const entry of glob.scan(tablesDir)) {
    files.push(entry.replaceAll('\\', '/'))
  }
  return files.sort((a, b) => {
    const [oa, pa] = schemaSortOrder(a)
    const [ob, pb] = schemaSortOrder(b)
    return oa !== ob ? oa - ob : pa.localeCompare(pb)
  })
}

export async function applySchema(): Promise<void> {
  const db = await getSystemDb()
  const files = await listSchemaFiles()
  for (const relPath of files) {
    const sql = await Bun.file(path.join(tablesDir, relPath)).text()
    try {
      await db.query(sql).collect()
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : String(cause)
      throw new Error(`Failed to apply schema ${relPath}: ${msg}`)
    }
  }
}

export async function isDatabaseSeeded(): Promise<boolean> {
  const db = await getSystemDb()
  try {
    const [rows] = await db
      .query<[{ count: number }[]]>(
        'SELECT count() AS count FROM user GROUP ALL'
      )
      .collect()
    return Number(rows?.[0]?.count ?? 0) > 0
  } catch {
    return false
  }
}

export async function runColocatedSeeds(): Promise<void> {
  // Ordered so shared users/tags/settings exist before feature graphs link to them.
  const seedModules = [
    '../app/views/Auth/seed.ts',
    '../app/views/Admin/seed.ts',
    '../app/views/Forum/seed.ts',
    '../app/views/Chat/seed.ts',
    '../app/views/Blog/seed.ts',
    '../app/views/Social/seed.ts',
    '../app/views/Events/seed.ts',
    '../app/views/Hangouts/seed.ts',
    '../app/views/Marketplace/seed.ts',
    '../app/views/Wiki/seed.ts'
  ]

  for (const relPath of seedModules) {
    const absPath = path.resolve(import.meta.dir, relPath)
    if (!(await Bun.file(absPath).exists())) {
      continue
    }
    const mod = (await import(absPath)) as { seed?: () => Promise<void> }
    if (typeof mod.seed === 'function') {
      await mod.seed()
    }
  }
}

export async function bootstrapDatabase(): Promise<void> {
  await applySchema()
  const seeded = await isDatabaseSeeded()
  if (!seeded) {
    await runColocatedSeeds()
  }
}
