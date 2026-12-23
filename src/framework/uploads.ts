import { existsSync, mkdirSync } from 'node:fs'
import { constants } from 'node:http2'
import path from 'node:path'

const UPLOADS_DIR = path.resolve('data/uploads')
const CACHE_DIR = path.join(UPLOADS_DIR, 'cache')

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const MAX_REQUEST_BODY_SIZE = MAX_UPLOAD_BYTES * 10 + 65_536
export const UPLOAD_WIDTHS = [128, 256, 480, 768, 1280, 1920] as const

const MAX_INPUT_PIXELS = 40_000_000
const ALLOWED_WIDTHS = new Set<number>(UPLOAD_WIDTHS)
const IMAGE_EXTENSIONS: Record<string, string> = {
  jpeg: 'jpg',
  jpg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif'
}
const KEY_PATTERN = /^[a-f0-9]{64}\.[a-z0-9]{1,10}$/
const INLINE_KEY_PATTERN = /^[a-f0-9]{64}\.(jpg|png|webp|gif)$/
const RESIZABLE_KEY_PATTERN = /^[a-f0-9]{64}\.(jpg|png|webp)$/
const EXT_PATTERN = /^[a-z0-9]{1,10}$/
const VARIANT_FILE_PATTERN = /^(\d+)\.webp$/

export interface UploadedFile {
  key: string
  url: string
  mimeType: string
  size: number
  width?: number
  height?: number
}

interface RouteRequest extends Request {
  params?: Record<string, string>
}

interface ImageInfo {
  ext: string
  mimeType: string
  width: number
  height: number
}

function originalPath(key: string): string {
  return path.join(UPLOADS_DIR, key)
}

function variantPath(key: string, width: number): string {
  return path.join(CACHE_DIR, `${key}-${width}.webp`)
}

function sha256(data: Uint8Array): string {
  return new Bun.CryptoHasher('sha256').update(data).digest('hex')
}

function safeExtension(filename: string): string {
  const raw = path.extname(filename).slice(1).toLowerCase()

  return EXT_PATTERN.test(raw) ? raw : 'bin'
}

async function detectImage(
  data: Uint8Array
): Promise<ImageInfo | undefined> {
  try {
    const metadata = await new Bun.Image(data, {
      maxPixels: MAX_INPUT_PIXELS
    }).metadata()
    const ext = IMAGE_EXTENSIONS[metadata.format]

    if (!ext) {
      return undefined
    }

    return {
      ext,
      mimeType: ext === 'jpg' ? 'image/jpeg' : `image/${ext}`,
      width: metadata.width,
      height: metadata.height
    }
  } catch {
    return undefined
  }
}

async function deleteIfExists(filePath: string): Promise<void> {
  try {
    await Bun.file(filePath).delete()
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error
    }
  }
}

export function uploadUrl(key: string, width?: number): string {
  return width === undefined
    ? `/uploads/${key}`
    : `/uploads/${key}/${width}.webp`
}

export function uploadWidths(sourceWidth: number): number[] {
  const widths = UPLOAD_WIDTHS.filter((width) => width <= sourceWidth)

  return widths.length ? [...widths] : [UPLOAD_WIDTHS[0]]
}

export async function upload(
  file: File
): Promise<UploadedFile | undefined> {
  if (!file.size || file.size > MAX_UPLOAD_BYTES) {
    return undefined
  }

  const data = await file.bytes()
  const image = await detectImage(data)
  const ext = image ? image.ext : safeExtension(file.name)
  const key = `${sha256(data)}.${ext}`
  const target = originalPath(key)

  if (!(await Bun.file(target).exists())) {
    mkdirSync(UPLOADS_DIR, { recursive: true })
    await Bun.write(target, data)
  }

  const mimeType = image
    ? image.mimeType
    : file.type || Bun.file(target).type || 'application/octet-stream'

  return {
    key,
    url: uploadUrl(key),
    mimeType,
    size: data.byteLength,
    ...(image ? { width: image.width, height: image.height } : {})
  }
}

export async function deleteUpload(key: string): Promise<boolean> {
  if (!KEY_PATTERN.test(key)) {
    return false
  }

  const target = originalPath(key)
  const existed = await Bun.file(target).exists()
  const cached = existsSync(CACHE_DIR)
    ? [...new Bun.Glob(`${key}-*.webp`).scanSync(CACHE_DIR)].map(
        (file) => deleteIfExists(path.join(CACHE_DIR, file))
      )
    : []

  await Promise.all([deleteIfExists(target), ...cached])

  return existed
}

export async function serveUpload(
  request: Request
): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, {
      status: constants.HTTP_STATUS_METHOD_NOT_ALLOWED,
      headers: { Allow: 'GET' }
    })
  }

  const key = (request as RouteRequest).params?.key ?? ''

  if (!KEY_PATTERN.test(key)) {
    return new Response(null, {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  const file = Bun.file(originalPath(key))

  if (!(await file.exists())) {
    return new Response(null, {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  const forceDownload =
    !INLINE_KEY_PATTERN.test(key) ||
    new URL(request.url).searchParams.has('download')

  return new Response(file, {
    status: constants.HTTP_STATUS_OK,
    headers: {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      ...(forceDownload
        ? { 'Content-Disposition': `attachment; filename="${key}"` }
        : {})
    }
  })
}

export async function serveUploadVariant(
  request: Request
): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, {
      status: constants.HTTP_STATUS_METHOD_NOT_ALLOWED,
      headers: { Allow: 'GET' }
    })
  }

  const params = (request as RouteRequest).params
  const key = params?.key ?? ''
  const match = VARIANT_FILE_PATTERN.exec(params?.file ?? '')
  const width = match ? Number(match[1]) : 0

  if (
    !RESIZABLE_KEY_PATTERN.test(key) ||
    !ALLOWED_WIDTHS.has(width)
  ) {
    return new Response(null, {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  const target = variantPath(key, width)
  const cached = Bun.file(target)

  if (await cached.exists()) {
    return new Response(cached, {
      status: constants.HTTP_STATUS_OK,
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Type': 'image/webp',
        'X-Content-Type-Options': 'nosniff'
      }
    })
  }

  const source = Bun.file(originalPath(key))

  if (!(await source.exists())) {
    return new Response(null, {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  const data = await source.bytes()
  const metadata = await new Bun.Image(data, {
    maxPixels: MAX_INPUT_PIXELS
  }).metadata()
  const encoded = await new Bun.Image(data, {
    maxPixels: MAX_INPUT_PIXELS
  })
    .resize(Math.min(width, metadata.width))
    .webp({ quality: 80 })
    .bytes()

  mkdirSync(CACHE_DIR, { recursive: true })
  await Bun.write(target, encoded)

  return new Response(Bun.file(target), {
    status: constants.HTTP_STATUS_OK,
    headers: {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Type': 'image/webp',
      'X-Content-Type-Options': 'nosniff'
    }
  })
}
