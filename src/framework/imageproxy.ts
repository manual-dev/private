import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

export interface ImageproxyOptions {
  host: string
  cacheDir: string
  baseUrl: string
}

export interface ImageproxyHandle {
  addr: string
  process: Bun.Subprocess
}

function reservePort(host: string): number {
  const probe = Bun.serve({
    hostname: host,
    port: 0,
    fetch: () => new Response()
  })
  const port = probe.port

  void probe.stop(true)

  if (!port) {
    throw new Error('Failed to bind internal imageproxy port')
  }

  return port
}

export function ensureImageproxy(rootDir: string): string {
  const binary = resolve(rootDir, 'bin/imageproxy')

  if (!existsSync(binary)) {
    const script = resolve(rootDir, 'scripts/get-imageproxy.ts')
    const result = Bun.spawnSync(
      [process.execPath, '--config=/dev/null', script],
      {
        cwd: rootDir,
        stdout: 'inherit',
        stderr: 'inherit'
      }
    )

    if (!result.success) {
      throw new Error('Failed to install imageproxy binary')
    }
  }

  return binary
}

export function startImageproxy(
  rootDir: string,
  { host, cacheDir, baseUrl }: ImageproxyOptions
): ImageproxyHandle {
  const binary = ensureImageproxy(rootDir)
  const port = reservePort(host)
  const addr = `${host}:${port}`
  const allowHost = new URL(baseUrl).hostname

  mkdirSync(cacheDir, { recursive: true })

  const child = Bun.spawn(
    [
      binary,
      '-addr',
      addr,
      '-baseURL',
      baseUrl,
      '-allowHosts',
      allowHost,
      '-contentTypes',
      'image/jpeg,image/png,image/webp',
      '-followRedirects=false',
      '-cache',
      cacheDir,
      '-timeout',
      '15s'
    ],
    {
      cwd: rootDir,
      stdout: 'inherit',
      stderr: 'inherit'
    }
  )

  return { addr, process: child }
}
