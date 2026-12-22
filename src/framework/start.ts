import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'
import { ORIGINALS_DIR, VARIANTS_DIR } from './media.ts'

import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const srcDir = resolve(import.meta.dir, '..')
const staticDir = resolve(import.meta.dir, '../../dist/static')
const publicDir = resolve(import.meta.dir, '../app/public')

await openDatabase()
mkdirSync(ORIGINALS_DIR, { recursive: true })
mkdirSync(VARIANTS_DIR, { recursive: true })

const server = startHttpServer({
  staticDir,
  publicDir,
  host: Bun.env.HOST ?? '0.0.0.0'
})

const unitTests = [
  ...new Bun.Glob('**/*.unit.test.{ts,tsx}').scanSync(srcDir)
].map((file) => resolve(srcDir, file))
const e2eTests = [
  ...new Bun.Glob('**/e2e.tsx').scanSync(srcDir)
].map((file) => resolve(srcDir, file))
const testFiles = [...unitTests, ...e2eTests]

for (const file of testFiles) {
  await import(file, { with: { type: 'text' } })
}

const tests = testFiles.length
  ? Bun.spawn(
      [
        process.execPath,
        'test',
        '--changed',
        '--bail=1',
        '--only-failures',
        '--no-orphans',
        '--pass-with-no-tests',
        ...testFiles
      ],
      {
        stdout: 'inherit',
        stderr: 'inherit',
        env: {
          ...Bun.env,
          E2E_BASE_URL: `http://127.0.0.1:${server.port}`
        }
      }
    )
  : undefined

function shutdown(): void {
  tests?.kill()
  void server.stop(true)
  closeDatabase()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
