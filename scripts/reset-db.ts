import { bootstrapDatabase } from '../src/framework/bootstrap.ts'
import { closeSystemDb, getSystemDb } from '../src/framework/system-db.ts'

async function main(): Promise<void> {
  const db = await getSystemDb()
  const ns = Bun.env.SURREAL_NS || 'community'
  const dbName = Bun.env.SURREAL_DB || 'main'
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
