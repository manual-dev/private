import { bootstrapDatabase } from '../src/framework/bootstrap.ts'
import { closeSystemDb, getSystemDb } from '../src/framework/system-db.ts'

const IDENT_PATTERN = /^[a-zA-Z0-9_-]+$/

function assertIdentifier(name: string, label: string): string {
  if (!IDENT_PATTERN.test(name)) {
    throw new Error(`Invalid SurrealDB ${label}: "${name}"`)
  }
  return name
}

async function main(): Promise<void> {
  const db = await getSystemDb()
  const ns = assertIdentifier(Bun.env.SURREAL_NS || 'community', 'namespace')
  const dbName = assertIdentifier(Bun.env.SURREAL_DB || 'main', 'database')
  await db
    .query(`REMOVE DATABASE IF EXISTS \`${dbName}\`; DEFINE DATABASE \`${dbName}\`;`)
    .collect()
  await db.use({ namespace: ns, database: dbName })
  await bootstrapDatabase()
  process.stdout.write(`Reset & bootstrapped SurrealDB (${ns}/${dbName})\n`)
}

try {
  await main()
} finally {
  await closeSystemDb()
}
