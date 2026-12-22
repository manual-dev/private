import { mkdirSync } from 'node:fs'
import { buildBrowserAssets } from './build.ts'

const { staticDir, watchFiles } = await buildBrowserAssets()

for (const file of watchFiles) {
  await import(file, { with: { type: 'text' } })
}

const { closeDatabase, openDatabase } = await import('./database.ts')
const { startHttpServer } = await import('./http.ts')
const { ORIGINALS_DIR, VARIANTS_DIR } = await import('./media.ts')

await openDatabase()
mkdirSync(ORIGINALS_DIR, { recursive: true })
mkdirSync(VARIANTS_DIR, { recursive: true })

const server = startHttpServer({
  staticDir,
  host: Bun.env.HOST ?? '0.0.0.0'
})

function shutdown(): void {
  void server.stop(true)
  closeDatabase()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
