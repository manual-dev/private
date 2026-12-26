import { startCaddy } from './caddy.ts'
import { appConfig } from './config.ts'
import { startHttpServer } from './http.ts'
import { getImageproxyConfig, startImageproxy } from './imageproxy.ts'
import { readAssetManifest } from './plugins/assets.ts'
import { runMigrations } from './plugins/migrations.ts'
import { startRqlite } from './rqlite.ts'

import { resolve } from 'node:path'

const srcDir = resolve(import.meta.dir, '..')
const rootDir = resolve(srcDir, '..')
const { port, host } = appConfig
const staticDir = resolve(rootDir, appConfig.staticDir)
const publicDir = resolve(rootDir, appConfig.publicDir)
const uploadsDir = resolve(rootDir, appConfig.uploadsDir)
const manifest = await readAssetManifest(
  resolve(rootDir, 'dist/manifest.json')
)
const clientScriptHash = manifest['csp:client-script']
const csp = clientScriptHash
  ? `frame-ancestors 'self'; script-src 'self' '${clientScriptHash}'`
  : "frame-ancestors 'self'; script-src 'self'"

if (!Number.isInteger(port) || port <= 0 || port >= 65_536) {
  throw new Error(`Invalid PORT value: ${port}`)
}

let rqlite: Bun.Subprocess | undefined
let server: ReturnType<typeof startHttpServer> | undefined
let imageproxy: Awaited<ReturnType<typeof startImageproxy>> | undefined
let caddy: Bun.Subprocess | undefined

function stopServices(): void {
  caddy?.kill()
  imageproxy?.process.kill()
  rqlite?.kill()
}

try {
  rqlite = await startRqlite(rootDir)
  await runMigrations({ watch: true })

  server = startHttpServer({
    host,
    port: 0
  })

  if (!server.port) {
    throw new Error('Failed to bind internal HTTP server port')
  }

  imageproxy = await startImageproxy(
    rootDir,
    getImageproxyConfig(uploadsDir)
  )

  caddy = await startCaddy(rootDir, {
    PORT: String(port),
    APP_UPSTREAM: `${host}:${server.port}`,
    IMAGEPROXY_UPSTREAM: imageproxy.addr,
    STATIC_DIR: staticDir,
    PUBLIC_DIR: publicDir,
    UPLOADS_DIR: uploadsDir,
    CSP_HEADER_VALUE: csp
  })
} catch (error) {
  stopServices()
  void server?.stop(true)
  throw error
}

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
  stopServices()
  void server?.stop(true)
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
process.once('exit', () => {
  tests?.kill()
  stopServices()
})
