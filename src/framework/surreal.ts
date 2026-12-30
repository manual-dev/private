import { chmodSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const SURREAL_VERSION = '4.0.2'

export interface SurrealOptions {
  url?: string
  dataDir?: string
  user?: string
  pass?: string
}

const trailingSlashPattern = /\/+$/
const loopbackHosts = new Set([
  '127.0.0.1',
  'localhost',
  '::1',
  '[::1]'
])

async function isReady(baseUrl: string): Promise<boolean> {
  try {
    const response = await fetch(`${baseUrl}/health`, {
      signal: AbortSignal.timeout(2000)
    })

    return response.ok
  } catch {
    return false
  }
}

export async function ensureSurreal(rootDir: string): Promise<string> {
  const binDir = resolve(rootDir, 'bin')
  const binary = resolve(binDir, 'surreal')

  if (existsSync(binary)) {
    return binary
  }

  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
  const url = `https://github.com/surrealdb/surrealdb/releases/download/v${SURREAL_VERSION}/surreal-v${SURREAL_VERSION}.linux-${arch}.tgz`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Failed to download SurrealDB (${response.status}): ${url}`
    )
  }

  const bytes = new Uint8Array(await response.arrayBuffer())

  mkdirSync(binDir, { recursive: true })
  const result = Bun.spawnSync(
    ['tar', '-xzf', '-', '-C', binDir, 'surreal'],
    { stdin: bytes }
  )

  if (!result.success) {
    throw new Error('Failed to extract surreal binary')
  }

  chmodSync(binary, 0o755)

  return binary
}

export async function startSurreal(
  rootDir: string,
  {
    url = Bun.env.SURREAL_URL || 'http://127.0.0.1:8004',
    dataDir = resolve(rootDir, 'data/surreal'),
    user = Bun.env.SURREAL_USER || 'root',
    pass = Bun.env.SURREAL_PASS || 'root'
  }: SurrealOptions = {}
): Promise<Bun.Subprocess | undefined> {
  const baseUrl = url.replace(trailingSlashPattern, '')

  if (await isReady(baseUrl)) {
    return undefined
  }

  const parsed = new URL(baseUrl)

  if (!loopbackHosts.has(parsed.hostname)) {
    throw new Error(`SurrealDB is not reachable at ${baseUrl}`)
  }

  const binary = await ensureSurreal(rootDir)
  const rawHost =
    parsed.hostname === 'localhost' ? '127.0.0.1' : parsed.hostname
  const bindHost =
    rawHost.startsWith('[') && rawHost.endsWith(']')
      ? rawHost.slice(1, -1)
      : rawHost
  const port = parsed.port || '8004'
  const host = bindHost.includes(':') ? `[${bindHost}]` : bindHost

  mkdirSync(dataDir, { recursive: true })

  const child = Bun.spawn(
    [
      binary,
      'start',
      '--bind',
      `${host}:${port}`,
      '--user',
      user,
      '--pass',
      pass,
      '--allow-guests',
      '--log',
      'warn',
      `surrealkv://${resolve(dataDir, 'db')}`
    ],
    {
      cwd: rootDir,
      stdout: 'ignore',
      stderr: 'inherit'
    }
  )

  for (let attempt = 0; attempt < 150; attempt++) {
    if (await isReady(baseUrl)) {
      return child
    }

    if (child.exitCode !== null) {
      throw new Error(
        `surreal exited early with code ${child.exitCode}`
      )
    }

    await Bun.sleep(100)
  }

  child.kill()
  throw new Error(`Timed out waiting for SurrealDB at ${baseUrl}`)
}
