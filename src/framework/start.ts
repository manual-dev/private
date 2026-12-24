import { startCaddy } from './caddy.ts'
import { closeDatabase, openDatabase } from './database.ts'
import { DEFAULT_CSP, startHttpServer } from './http.ts'
import { UPLOADS_DIR } from './uploads.ts'

import { resolve } from 'node:path'

const DEFAULT_PORT = 3000
const LOOPBACK_HOST = '127.0.0.1'

function readPort(value: string | undefined): number {
  const parsed = Number(value)

  return value &&
    Number.isInteger(parsed) &&
    parsed > 0 &&
    parsed < 65_536
    ? parsed
    : DEFAULT_PORT
}

const srcDir = resolve(import.meta.dir, '..')
const rootDir = resolve(srcDir, '..')
const staticDir = resolve(rootDir, 'dist/static')
const publicDir = resolve(srcDir, 'app/public')
const port = readPort(Bun.env.PORT)
const csp = Bun.env.CSP_HEADER_VALUE || DEFAULT_CSP

openDatabase()

const server = startHttpServer({
  host: LOOPBACK_HOST,
  port: 0
})

if (!server.port) {
  throw new Error('Failed to bind internal HTTP server port')
}

const caddy = await startCaddy(rootDir, {
  port,
  upstream: `${LOOPBACK_HOST}:${server.port}`,
  staticDir,
  publicDir,
  uploadsDir: UPLOADS_DIR,
  csp
})

process.stdout.write(`App is ready on http://localhost:${port}\n`)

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
          E2E_BASE_URL: `http://${LOOPBACK_HOST}:${port}`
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
process.once('exit', () => {
  tests?.kill()
  caddy.kill()
})
