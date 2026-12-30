import { asRoot, executeSurql, surqlOne } from './database.ts'

import path from 'node:path'

const schemaPath = path.resolve(import.meta.dir, 'schema.surql')

export async function applySchema(): Promise<void> {
  const schema = await Bun.file(schemaPath).text()
  const [, err] = await executeSurql(schema, { asRoot: true })
  if (err) {
    throw new Error(`Failed to apply SurrealDB schema: ${err.message}`)
  }
}

export async function isDatabaseSeeded(): Promise<boolean> {
  const [row, err] = await asRoot(() =>
    surqlOne<{ count: number }>`SELECT count() AS count FROM user GROUP ALL`
  )
  if (err || !row) {
    return false
  }
  return Number(row.count ?? 0) > 0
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
      await asRoot(() => mod.seed!())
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
