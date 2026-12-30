import { chmodSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const CENTRIFUGO_VERSION = '6.10.6'
const trailingSlashPattern = /\/+$/
const loopbackHosts = new Set([
  '127.0.0.1',
  'localhost',
  '::1',
  '[::1]'
])

export const BOOT_CHANNEL = 'system/boot'

export interface CentrifugoInstance {
  url: string
  addr: string
  apiKey: string
  process?: Bun.Subprocess
}

export interface CentrifugoOptions {
  url?: string
  apiKey?: string
  host?: string
  allowedOrigins?: readonly string[]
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
    throw new Error('Failed to bind internal Centrifugo port')
  }

  return port
}

function createApiKey(): string {
  const bytes = new Uint8Array(32)

  crypto.getRandomValues(bytes)

  return Array.from(bytes, (b) =>
    b.toString(16).padStart(2, '0')
  ).join('')
}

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

export async function ensureCentrifugo(
  rootDir: string
): Promise<string> {
  const binDir = resolve(rootDir, 'bin')
  const binary = resolve(binDir, 'centrifugo')

  if (existsSync(binary)) {
    return binary
  }

  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
  const archive = `centrifugo_${CENTRIFUGO_VERSION}_linux_${arch}.tar.gz`
  const url = `https://github.com/centrifugal/centrifugo/releases/download/v${CENTRIFUGO_VERSION}/${archive}`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Failed to download Centrifugo (${response.status}): ${url}`
    )
  }

  const bytes = new Uint8Array(await response.arrayBuffer())

  mkdirSync(binDir, { recursive: true })
  const result = Bun.spawnSync(
    ['tar', '-xzf', '-', '-C', binDir, 'centrifugo'],
    { stdin: bytes }
  )

  if (!result.success) {
    throw new Error('Failed to extract Centrifugo binary')
  }

  chmodSync(binary, 0o755)

  return binary
}

export async function startCentrifugo(
  rootDir: string,
  {
    url = Bun.env.CENTRIFUGO_URL,
    apiKey = Bun.env.CENTRIFUGO_API_KEY,
    host = '127.0.0.1',
    allowedOrigins = []
  }: CentrifugoOptions = {}
): Promise<CentrifugoInstance> {
  if (url) {
    const baseUrl = url.replace(trailingSlashPattern, '')

    if (!apiKey) {
      throw new Error(
        'CENTRIFUGO_API_KEY is required when CENTRIFUGO_URL is set'
      )
    }

    const parsed = new URL(baseUrl)
    const ready = await isReady(baseUrl)

    if (!ready && !loopbackHosts.has(parsed.hostname)) {
      throw new Error(`Centrifugo is not reachable at ${baseUrl}`)
    }

    if (ready) {
      return {
        url: baseUrl,
        addr: parsed.host,
        apiKey
      }
    }
  }

  const binary = await ensureCentrifugo(rootDir)
  const parsedUrl = url ? new URL(url) : undefined
  const rawHost =
    parsedUrl?.hostname === 'localhost' || !parsedUrl
      ? host
      : parsedUrl.hostname
  const bindHost =
    rawHost.startsWith('[') && rawHost.endsWith(']')
      ? rawHost.slice(1, -1)
      : rawHost
  const port = parsedUrl?.port
    ? Number(parsedUrl.port)
    : reservePort(bindHost)
  const formattedHost = bindHost.includes(':')
    ? `[${bindHost}]`
    : bindHost
  const addr = `${formattedHost}:${port}`
  const baseUrl = `http://${addr}`
  const effectiveApiKey = apiKey || createApiKey()
  const child = Bun.spawn([binary], {
    cwd: rootDir,
    stdout: 'ignore',
    stderr: 'inherit',
    env: {
      ...Bun.env,
      CENTRIFUGO_HTTP_SERVER_ADDRESS: bindHost,
      CENTRIFUGO_HTTP_SERVER_PORT: String(port),
      CENTRIFUGO_HEALTH_ENABLED: 'true',
      CENTRIFUGO_ADMIN_ENABLED: 'false',
      CENTRIFUGO_HTTP_API_DISABLED: 'false',
      CENTRIFUGO_HTTP_API_KEY: effectiveApiKey,
      CENTRIFUGO_CLIENT_ALLOW_ANONYMOUS_CONNECT_WITHOUT_TOKEN: 'true',
      CENTRIFUGO_CHANNEL_WITHOUT_NAMESPACE_ALLOW_SUBSCRIBE_FOR_CLIENT:
        'true',
      CENTRIFUGO_CHANNEL_WITHOUT_NAMESPACE_ALLOW_SUBSCRIBE_FOR_ANONYMOUS:
        'true',
      CENTRIFUGO_CLIENT_ALLOWED_ORIGINS: allowedOrigins.join(' ')
    }
  })

  for (let attempt = 0; attempt < 100; attempt++) {
    if (await isReady(baseUrl)) {
      return {
        url: baseUrl,
        addr,
        apiKey: effectiveApiKey,
        process: child
      }
    }

    if (child.exitCode !== null) {
      throw new Error(
        `centrifugo exited early with code ${child.exitCode}`
      )
    }

    await Bun.sleep(100)
  }

  child.kill()
  throw new Error(`Timed out waiting for Centrifugo at ${baseUrl}`)
}

export async function publishToCentrifugo(
  instance: Pick<CentrifugoInstance, 'url' | 'apiKey'>,
  channel: string,
  data: unknown = {}
): Promise<boolean> {
  const response = await fetch(`${instance.url}/api/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': instance.apiKey
    },
    body: JSON.stringify({ channel, data }),
    signal: AbortSignal.timeout(2000)
  })

  if (!response.ok) {
    throw new Error(
      `Centrifugo publish failed (${response.status}) for channel "${channel}"`
    )
  }

  return true
}

export function createCentrifugoPublisher(
  instance: Pick<CentrifugoInstance, 'url' | 'apiKey'>
): (channel: string, data?: unknown) => void {
  return (channel, data) => {
    void publishToCentrifugo(instance, channel, data).catch(
      (error) => {
        console.error(error)
      }
    )
  }
}
