import { chmodSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const CADDY_VERSION = '2.11.9'
const CADDY_CHECKSUMS: Record<string, string> = {
  x64: '0e85544340290a16ce4bfb76fe7d65e9de1bf3a6e67f5ccfff30b30d27ea4c73e078077b7bf3e58ae60b6b12e44327705287059c775bca5782e8ee85ea7edd75',
  arm64:
    '9e5e76d7888542924de2c25353ae87c5f77e2a22c5b1198633cae13688922282e05383d142599205c88d8d80eee5e967d291214d7abce4835329a191b20dd6e0'
}

export async function ensureCaddy(rootDir: string): Promise<string> {
  const binDir = resolve(rootDir, 'bin')
  const binary = resolve(binDir, 'caddy')

  if (existsSync(binary)) {
    return binary
  }

  const expected = CADDY_CHECKSUMS[process.arch]

  if (!expected) {
    throw new Error(`Unsupported architecture: ${process.arch}`)
  }

  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
  const url = `https://github.com/caddyserver/caddy/releases/download/v${CADDY_VERSION}/caddy_${CADDY_VERSION}_linux_${arch}.tar.gz`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Failed to download Caddy (${response.status}): ${url}`
    )
  }

  const bytes = new Uint8Array(await response.arrayBuffer())
  const actual = new Bun.CryptoHasher('sha512')
    .update(bytes)
    .digest('hex')

  if (actual !== expected) {
    throw new Error(`Caddy checksum mismatch for ${url}`)
  }

  mkdirSync(binDir, { recursive: true })
  const result = Bun.spawnSync(
    ['tar', '-xzf', '-', '-C', binDir, 'caddy'],
    { stdin: bytes }
  )

  if (!result.success) {
    throw new Error('Failed to extract Caddy binary')
  }

  chmodSync(binary, 0o755)

  return binary
}

export async function startCaddy(
  rootDir: string,
  env: Record<string, string | undefined>
): Promise<Bun.Subprocess> {
  const binary = await ensureCaddy(rootDir)
  const configPath = resolve(rootDir, 'Caddyfile')

  return Bun.spawn(
    [binary, 'run', '--config', configPath, '--adapter', 'caddyfile'],
    {
      cwd: rootDir,
      stdout: 'inherit',
      stderr: 'inherit',
      env: { ...Bun.env, ...env }
    }
  )
}
