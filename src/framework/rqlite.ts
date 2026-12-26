import { chmodSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const RQLITE_VERSION = '10.11.0'
const RQLITE_CHECKSUMS: Record<string, string> = {
  x64: '07bf56fb47df115e3489be58e1d3e56ca05c2e70d2f7d336ea36a42ab4ebe132',
  arm64:
    '2bfc970d528403b9c2e829b915a67160db98532f8e66c5570dae91788e4ccad4'
}

export interface RqliteOptions {
  url?: string
  dataDir?: string
}

const trailingSlashPattern = /\/+$/
const loopbackHosts = new Set(['127.0.0.1', 'localhost', '::1'])

function reservePort(host: string): number {
  const probe = Bun.serve({
    hostname: host,
    port: 0,
    fetch: () => new Response()
  })
  const port = probe.port

  void probe.stop(true)

  if (!port) {
    throw new Error('Failed to bind internal rqlite raft port')
  }

  return port
}

async function isReady(baseUrl: string): Promise<boolean> {
  try {
    const response = await fetch(`${baseUrl}/readyz`)

    return response.ok
  } catch {
    return false
  }
}

export async function ensureRqlite(rootDir: string): Promise<string> {
  const binDir = resolve(rootDir, 'bin')
  const binary = resolve(binDir, 'rqlited')

  if (existsSync(binary)) {
    return binary
  }

  const expected = RQLITE_CHECKSUMS[process.arch]

  if (!expected) {
    throw new Error(`Unsupported architecture: ${process.arch}`)
  }

  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
  const dirName = `rqlite-v${RQLITE_VERSION}-linux-${arch}`
  const url = `https://github.com/rqlite/rqlite/releases/download/v${RQLITE_VERSION}/${dirName}.tar.gz`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Failed to download rqlite (${response.status}): ${url}`
    )
  }

  const bytes = new Uint8Array(await response.arrayBuffer())
  const actual = new Bun.CryptoHasher('sha256')
    .update(bytes)
    .digest('hex')

  if (actual !== expected) {
    throw new Error(`rqlite checksum mismatch for ${url}`)
  }

  mkdirSync(binDir, { recursive: true })
  const result = Bun.spawnSync(
    [
      'tar',
      '-xzf',
      '-',
      '-C',
      binDir,
      '--strip-components=1',
      `${dirName}/rqlited`
    ],
    { stdin: bytes }
  )

  if (!result.success) {
    throw new Error('Failed to extract rqlited binary')
  }

  chmodSync(binary, 0o755)

  return binary
}

export async function startRqlite(
  rootDir: string,
  {
    url = Bun.env.RQLITE_URL || 'http://127.0.0.1:4001',
    dataDir = resolve(rootDir, 'data/rqlite')
  }: RqliteOptions = {}
): Promise<Bun.Subprocess | undefined> {
  const baseUrl = url.replace(trailingSlashPattern, '')

  if (await isReady(baseUrl)) {
    return undefined
  }

  const parsed = new URL(baseUrl)

  if (!loopbackHosts.has(parsed.hostname)) {
    throw new Error(`rqlite is not reachable at ${baseUrl}`)
  }

  const binary = await ensureRqlite(rootDir)
  const host = parsed.hostname === 'localhost' ? '127.0.0.1' : parsed.hostname
  const httpPort = parsed.port || '4001'
  const raftPort = reservePort(host)

  mkdirSync(dataDir, { recursive: true })

  const child = Bun.spawn(
    [
      binary,
      '-fk',
      '-node-id',
      '1',
      '-http-addr',
      `${host}:${httpPort}`,
      '-raft-addr',
      `${host}:${raftPort}`,
      dataDir
    ],
    {
      cwd: rootDir,
      stdout: 'inherit',
      stderr: 'inherit'
    }
  )

  for (let attempt = 0; attempt < 100; attempt++) {
    if (await isReady(baseUrl)) {
      return child
    }

    if (child.exitCode !== null) {
      throw new Error(`rqlited exited early with code ${child.exitCode}`)
    }

    await Bun.sleep(100)
  }

  child.kill()
  throw new Error(`Timed out waiting for rqlite at ${baseUrl}`)
}
