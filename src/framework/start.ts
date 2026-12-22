import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'
import { MAX_REQUEST_BODY_SIZE, mediaRoutes } from '../app/media.ts'

import { resolve } from 'node:path'

const srcDir = resolve(import.meta.dir, '..')
const staticDir = resolve(import.meta.dir, '../../dist/static')
const publicDir = resolve(import.meta.dir, '../app/public')

openDatabase()

const server = startHttpServer({
  staticDir,
  publicDir,
  routes: mediaRoutes,
  maxRequestBodySize: MAX_REQUEST_BODY_SIZE,
  host: Bun.env.HOST ?? '0.0.0.0'
})

const testFiles = [
  ...new Bun.Glob('**/*.unit.test.{ts,tsx}').scanSync(srcDir),
  ...new Bun.Glob('**/e2e.tsx').scanSync(srcDir)
]
  .sort()
  .map((file) => resolve(srcDir, file))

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
