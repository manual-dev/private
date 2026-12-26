import { chmodSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const CADDY_VERSION = '2.11.9'

export async function ensureCaddy(rootDir: string): Promise<string> {
  const binDir = resolve(rootDir, 'bin')
  const binary = resolve(binDir, 'caddy')

  if (existsSync(binary)) {
    return binary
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
