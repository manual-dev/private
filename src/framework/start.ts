import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'
import { ORIGINALS_DIR, VARIANTS_DIR } from './media.ts'

const srcDir = resolve(import.meta.dir, '..')
const staticDir = resolve(import.meta.dir, '../../dist/static')

await openDatabase()
mkdirSync(ORIGINALS_DIR, { recursive: true })
mkdirSync(VARIANTS_DIR, { recursive: true })

const server = startHttpServer({
  staticDir,
  host: Bun.env.HOST ?? '0.0.0.0'
})

const unitTests = [
  ...new Bun.Glob('**/*.unit.test.{ts,tsx}').scanSync(srcDir)
].map((file) => resolve(srcDir, file))

for (const file of unitTests) {
  await import(file, { with: { type: 'text' } })
}

const tests = unitTests.length
  ? Bun.spawn([process.execPath, 'test', ...unitTests], {
      stdout: 'inherit',
      stderr: 'inherit'
    })
  : undefined

function shutdown(): void {
  tests?.kill()
  void server.stop(true)
  closeDatabase()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
