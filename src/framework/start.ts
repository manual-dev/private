import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'
import { ORIGINALS_DIR, VARIANTS_DIR } from './media.ts'

const staticDir = resolve(import.meta.dir, '../../dist/static')

await openDatabase()
mkdirSync(ORIGINALS_DIR, { recursive: true })
mkdirSync(VARIANTS_DIR, { recursive: true })

const server = startHttpServer({
  staticDir,
  host: Bun.env.HOST ?? '0.0.0.0'
})

const tests = Bun.spawn(
  [
    process.execPath,
    'test',
    'src/framework/jsx.unit.test.tsx',
    'src/framework/server.unit.test.tsx'
  ],
  { stdout: 'inherit', stderr: 'inherit' }
)

function shutdown(): void {
  tests.kill()
  void server.stop(true)
  closeDatabase()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
