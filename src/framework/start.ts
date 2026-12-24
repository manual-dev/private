import { startCaddy } from './caddy.ts'
import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'

import { resolve } from 'node:path'

const srcDir = resolve(import.meta.dir, '..')
const rootDir = resolve(srcDir, '..')
const staticDir = resolve(rootDir, 'dist/static')
const publicDir = resolve(srcDir, 'app/public')
const uploadsDir = resolve(rootDir, 'data/uploads')
const publicPort = Number(Bun.env.PORT ?? Bun.env.APP_PORT ?? 3000)
const internalPort = Number(Bun.env.INTERNAL_PORT ?? 0)
const caddyAddress = Bun.env.CADDY_ADDRESS ?? `:${publicPort}`

openDatabase()

const server = startHttpServer({
  host: '127.0.0.1',
  port: internalPort
})

const caddy = await startCaddy(rootDir, {
  CADDY_ADDRESS: caddyAddress,
  APP_UPSTREAM: `127.0.0.1:${server.port ?? internalPort}`,
  STATIC_DIR: staticDir,
  PUBLIC_DIR: publicDir,
  UPLOADS_DIR: uploadsDir,
  CSP_HEADER_VALUE:
    Bun.env.CSP_HEADER_VALUE ?? "frame-ancestors 'self'"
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
          E2E_BASE_URL: `http://127.0.0.1:${publicPort}`
        }
      }
    )
  : undefined

function shutdown(): void {
  tests?.kill()
  caddy.kill()
  void server.stop(true)
  closeDatabase()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
