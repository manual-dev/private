import { mkdirSync } from 'node:fs'
import { buildBrowserAssets } from './build.ts'
import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'
import { ORIGINALS_DIR, VARIANTS_DIR } from './media.ts'

const staticDir = await buildBrowserAssets()

openDatabase()
mkdirSync(ORIGINALS_DIR, { recursive: true })
mkdirSync(VARIANTS_DIR, { recursive: true })

const server = startHttpServer({
  staticDir,
  port: Number(Bun.env.PORT ?? 3000),
  host: Bun.env.HOST ?? '0.0.0.0'
})

function shutdown(): void {
  void server.stop(true)
  closeDatabase()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
