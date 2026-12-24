import { startCaddy } from './caddy.ts'
import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'

import { resolve } from 'node:path'

function requireEnv(name: string): string {
  const value = Bun.env[name]

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return value
}

const srcDir = resolve(import.meta.dir, '..')
const rootDir = resolve(srcDir, '..')
const port = Number(requireEnv('PORT'))
const host = requireEnv('HOST')
const staticDir = resolve(rootDir, requireEnv('STATIC_DIR'))
const publicDir = resolve(rootDir, requireEnv('PUBLIC_DIR'))
const uploadsDir = resolve(rootDir, requireEnv('UPLOADS_DIR'))
const csp = requireEnv('CSP_HEADER_VALUE')

if (!Number.isInteger(port) || port <= 0 || port >= 65_536) {
  throw new Error(`Invalid PORT value: ${Bun.env.PORT}`)
}

openDatabase()

const server = startHttpServer({
  host,
  port: 0
})

if (!server.port) {
  throw new Error('Failed to bind internal HTTP server port')
}

const caddy = startCaddy(rootDir, {
  PORT: String(port),
  APP_UPSTREAM: `${host}:${server.port}`,
  STATIC_DIR: staticDir,
  PUBLIC_DIR: publicDir,
  UPLOADS_DIR: uploadsDir,
  CSP_HEADER_VALUE: csp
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
          E2E_BASE_URL: `http://${host}:${port}`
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
