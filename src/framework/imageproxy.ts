import { appConfig } from './config.ts'

import {
  chmodSync,
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readSync,
  rmSync,
  statSync
} from 'node:fs'
import { join, resolve } from 'node:path'

const IMAGEPROXY_IMAGE = 'willnorris/imageproxy'
const IMAGEPROXY_VERSION = '0.13.0'

export const IMAGE_SIZE_STEP = 100
export const IMAGE_MAX_SIZE = 2000
export const IMAGE_QUALITY_LEVELS = [20, 40, 60, 80, 100] as const
export const IMAGE_DEFAULT_QUALITY = 80

const IMAGE_DIMENSIONS = Array.from(
  { length: IMAGE_MAX_SIZE / IMAGE_SIZE_STEP + 1 },
  (_, index) => index * IMAGE_SIZE_STEP
)
const IMAGE_FIT_MODES = ['', ',fit'] as const

export interface ImageproxyOptions {
  host: string
  cacheDir: string
  baseUrl: string
}

export interface ImageproxyHandle {
  addr: string
  process: Bun.Subprocess
}

function md5(value: string): string {
  return new Bun.CryptoHasher('md5').update(value).digest('hex')
}

function cacheEntryPath(hash: string): string {
  return `${hash.slice(0, 2)}/${hash.slice(2, 4)}/${hash}`
}

export function roundImageSize(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0
  }

  return Math.min(
    IMAGE_MAX_SIZE,
    Math.max(
      IMAGE_SIZE_STEP,
      Math.round(value / IMAGE_SIZE_STEP) * IMAGE_SIZE_STEP
    )
  )
}

export function getImageproxyConfig(
  uploadsDir = resolve(appConfig.uploadsDir)
): ImageproxyOptions {
  const { host, port } = appConfig
  const loopbackHost =
    host === '0.0.0.0' || host === '::' ? '127.0.0.1' : host

  return {
    host: loopbackHost,
    cacheDir: resolve(uploadsDir, 'cache'),
    baseUrl: `http://${loopbackHost}:${port}/uploads/`
  }
}

export function purgeImageproxyCache(
  cacheDir: string,
  baseUrl: string,
  key: string
): number {
  if (!existsSync(cacheDir)) {
    return 0
  }

  const existing = new Set(new Bun.Glob('*/*/*').scanSync(cacheDir))

  if (!existing.size) {
    return 0
  }

  const sourceUrl = `${baseUrl}${key}`
  const deleteIfCached = (cacheKey: string): number => {
    const rel = cacheEntryPath(md5(cacheKey))

    if (!existing.has(rel)) {
      return 0
    }

    rmSync(join(cacheDir, rel), { force: true })

    return 1
  }

  let removed = deleteIfCached(sourceUrl)

  for (const width of IMAGE_DIMENSIONS) {
    for (const height of IMAGE_DIMENSIONS) {
      for (const fit of IMAGE_FIT_MODES) {
        for (const quality of IMAGE_QUALITY_LEVELS) {
          removed += deleteIfCached(
            `${sourceUrl}#${width}x${height}${fit},jpeg,q${quality}`
          )
        }
      }
    }
  }

  return removed
}

export function getCachedImageSize(
  cacheDir: string,
  baseUrl: string,
  key: string,
  opts?: string
): number | undefined {
  const sourceUrl = `${baseUrl}${key}`
  const cacheKey = opts ? `${sourceUrl}#${opts}` : sourceUrl
  const filePath = join(cacheDir, cacheEntryPath(md5(cacheKey)))

  let fd: number | undefined

  try {
    const fileSize = statSync(filePath).size

    fd = openSync(filePath, 'r')
    const buf = Buffer.alloc(Math.min(fileSize, 2048))
    const read = readSync(fd, buf, 0, buf.length, 0)
    const head = buf.subarray(0, read).toString('latin1')
    const contentLength = /^Content-Length:\s*(\d+)/im.exec(head)

    if (contentLength) {
      return Number(contentLength[1])
    }

    const headerEnd = head.indexOf('\r\n\r\n')

    return headerEnd >= 0 ? fileSize - (headerEnd + 4) : undefined
  } catch {
    return undefined
  } finally {
    if (fd !== undefined) {
      closeSync(fd)
    }
  }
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

export async function ensureImageproxy(
  rootDir: string
): Promise<string> {
  const binDir = resolve(rootDir, 'bin')
  const binary = resolve(binDir, 'imageproxy')

  if (existsSync(binary)) {
    return binary
  }

  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
  const tokenRes = await fetch(
    `https://ghcr.io/token?service=ghcr.io&scope=repository:${IMAGEPROXY_IMAGE}:pull`
  )

  if (!tokenRes.ok) {
    throw new Error(
      `Failed to fetch imageproxy registry token (${tokenRes.status})`
    )
  }

  const { token } = (await tokenRes.json()) as { token: string }
  const headers = { Authorization: `Bearer ${token}` }
  const indexRes = await fetch(
    `https://ghcr.io/v2/${IMAGEPROXY_IMAGE}/manifests/${IMAGEPROXY_VERSION}`,
    {
      headers: {
        ...headers,
        Accept: 'application/vnd.oci.image.index.v1+json'
      }
    }
  )

  if (!indexRes.ok) {
    throw new Error(
      `Failed to fetch imageproxy manifest (${indexRes.status})`
    )
  }

  const index = (await indexRes.json()) as {
    manifests: {
      digest: string
      platform: { os: string; architecture: string }
    }[]
  }
  const entry = index.manifests.find(
    (item) =>
      item.platform.os === 'linux' &&
      item.platform.architecture === arch
  )

  if (!entry) {
    throw new Error(
      `No imageproxy ${IMAGEPROXY_VERSION} image for linux/${arch}`
    )
  }

  const manifestRes = await fetch(
    `https://ghcr.io/v2/${IMAGEPROXY_IMAGE}/manifests/${entry.digest}`,
    {
      headers: {
        ...headers,
        Accept: 'application/vnd.oci.image.manifest.v1+json'
      }
    }
  )

  if (!manifestRes.ok) {
    throw new Error(
      `Failed to fetch imageproxy layer manifest (${manifestRes.status})`
    )
  }

  const manifest = (await manifestRes.json()) as {
    layers: { digest: string }[]
  }
  const layer = manifest.layers.at(-1)

  if (!layer) {
    throw new Error(
      `Imageproxy ${IMAGEPROXY_VERSION} manifest contains no layers`
    )
  }
  const url = `https://ghcr.io/v2/${IMAGEPROXY_IMAGE}/blobs/${layer.digest}`
  const response = await fetch(url, { headers })

  if (!response.ok) {
    throw new Error(
      `Failed to download imageproxy (${response.status}): ${url}`
    )
  }

  const bytes = new Uint8Array(await response.arrayBuffer())

  mkdirSync(binDir, { recursive: true })
  const result = Bun.spawnSync(
    [
      'tar',
      '-xzf',
      '-',
      '-C',
      binDir,
      '--strip-components=1',
      'app/imageproxy'
    ],
    { stdin: bytes }
  )

  if (!result.success) {
    throw new Error('Failed to extract imageproxy binary')
  }

  chmodSync(binary, 0o755)

  return binary
}

export async function startImageproxy(
  rootDir: string,
  { host, cacheDir, baseUrl }: ImageproxyOptions
): Promise<ImageproxyHandle> {
  const binary = await ensureImageproxy(rootDir)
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
