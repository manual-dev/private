import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

export function ensureCaddy(rootDir: string): string {
  const binary = resolve(rootDir, 'bin/caddy')

  if (!existsSync(binary)) {
    const script = resolve(rootDir, 'scripts/get-caddy.ts')
    const result = Bun.spawnSync(
      [process.execPath, '--config=/dev/null', script],
      {
        cwd: rootDir,
        stdout: 'inherit',
        stderr: 'inherit'
      }
    )

    if (!result.success) {
      throw new Error('Failed to install Caddy binary')
    }
  }

  return binary
}

export function startCaddy(
  rootDir: string,
  env: Record<string, string | undefined>
): Bun.Subprocess {
  const binary = ensureCaddy(rootDir)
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
