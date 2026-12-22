import { getDb } from '#database'

import { StatusCodes } from 'http-status-codes'
import { existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'

import type { RouteTable } from '../framework/http.ts'

const MEDIA_DIR = path.resolve('data/media')
const CACHE_DIR = path.join(MEDIA_DIR, 'cache')

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const MAX_REQUEST_BODY_SIZE = MAX_UPLOAD_BYTES * 10 + 65_536

const MAX_INPUT_PIXELS = 40_000_000
const VARIANT_WIDTHS = [128, 256, 480, 768, 1280, 1920]
const ALLOWED_WIDTHS = new Set(VARIANT_WIDTHS)
const ALLOWED_FORMATS = new Set(['image/jpeg', 'image/png', 'image/webp'])
const KEY_PATTERN = /^[a-f0-9]{64}$/
const VARIANT_FILE_PATTERN = /^(\d+)\.webp$/

export interface MediaItem {
  id: number
  key: string
  filename: string
  mimeType: string
  size: number
  width: number
  height: number
  createdAt: string
  originalUrl: string
  widths: number[]
}

interface MediaRow {
  id: number
  key: string
  filename: string
  mime_type: string
  size: number
  width: number
  height: number
  created_at: string
}

interface RouteRequest extends Request {
  params?: Record<string, string>
}

function originalPath(key: string): string {
  return path.join(MEDIA_DIR, key)
}

function variantPath(key: string, width: number): string {
  return path.join(CACHE_DIR, `${key}-${width}.webp`)
}

function sha256(data: Uint8Array): string {
  return new Bun.CryptoHasher('sha256').update(data).digest('hex')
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

export function variantWidths(sourceWidth: number): number[] {
  const widths = VARIANT_WIDTHS.filter((width) => width <= sourceWidth)

  return widths.length ? widths : [VARIANT_WIDTHS[0]]
}

export function variantUrl(key: string, width: number): string {
  return `/media/${key}/${width}.webp`
}

function mapRow(row: MediaRow): MediaItem {
  return {
    id: row.id,
    key: row.key,
    filename: row.filename,
    mimeType: row.mime_type,
    size: row.size,
    width: row.width,
    height: row.height,
    createdAt: row.created_at,
    originalUrl: `/media/${row.key}`,
    widths: variantWidths(row.width)
  }
}

export function listMedia(): MediaItem[] {
  const rows = getDb()
    .query(
      'SELECT id, key, filename, mime_type, size, width, height, created_at FROM media ORDER BY id DESC'
    )
    .all() as MediaRow[]

  return rows.map(mapRow)
}

function getMediaByKey(key: string): MediaItem | undefined {
  const row = getDb()
    .query(
      'SELECT id, key, filename, mime_type, size, width, height, created_at FROM media WHERE key = ?'
    )
    .get(key) as MediaRow | undefined

  return row ? mapRow(row) : undefined
}

export async function saveMedia(file: File): Promise<MediaItem | undefined> {
  if (!file.size || file.size > MAX_UPLOAD_BYTES) {
    return undefined
  }

  const data = await file.bytes()
  const key = sha256(data)
  const existing = getMediaByKey(key)

  if (existing) {
    return existing
  }

  let metadata: { width: number; height: number; format: string }

  try {
    metadata = await new Bun.Image(data, {
      maxPixels: MAX_INPUT_PIXELS
    }).metadata()
  } catch {
    return undefined
  }

  const mimeType =
    metadata.format === 'jpg'
      ? 'image/jpeg'
      : `image/${metadata.format}`

  if (!ALLOWED_FORMATS.has(mimeType)) {
    return undefined
  }

  mkdirSync(MEDIA_DIR, { recursive: true })
  await Bun.write(originalPath(key), data)

  const filename = path.basename(file.name || 'upload')
  const row = getDb()
    .query(
      `INSERT INTO media (key, filename, mime_type, size, width, height)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(key) DO NOTHING
       RETURNING id, key, filename, mime_type, size, width, height, created_at`
    )
    .get(
      key,
      filename,
      mimeType,
      data.byteLength,
      metadata.width,
      metadata.height
    ) as MediaRow | undefined

  return row ? mapRow(row) : getMediaByKey(key)
}

export async function deleteMedia(id: number): Promise<boolean> {
  const deleted = getDb()
    .query('DELETE FROM media WHERE id = ? RETURNING key')
    .get(id) as { key: string } | undefined

  if (!deleted) {
    return false
  }

  const cached = existsSync(CACHE_DIR)
    ? [...new Bun.Glob(`${deleted.key}-*.webp`).scanSync(CACHE_DIR)].map((file) =>
        deleteIfExists(path.join(CACHE_DIR, file))
      )
    : []

  await Promise.all([deleteIfExists(originalPath(deleted.key)), ...cached])

  return true
}

function safeDownloadName(item: MediaItem): string {
  const ext = item.mimeType.split('/')[1] ?? 'bin'

  return `original-${item.id}.${ext}`
}

async function serveOriginal(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, {
      status: StatusCodes.METHOD_NOT_ALLOWED,
      headers: { Allow: 'GET' }
    })
  }

  const key = (request as RouteRequest).params?.key ?? ''

  if (!KEY_PATTERN.test(key)) {
    return new Response(null, { status: StatusCodes.NOT_FOUND })
  }

  const item = getMediaByKey(key)

  if (!item) {
    return new Response(null, { status: StatusCodes.NOT_FOUND })
  }

  const file = Bun.file(originalPath(key))

  if (!(await file.exists())) {
    return new Response(null, { status: StatusCodes.NOT_FOUND })
  }

  return new Response(file, {
    status: StatusCodes.OK,
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Type': item.mimeType,
      'Content-Disposition': `attachment; filename="${safeDownloadName(item)}"`
    }
  })
}

async function serveVariant(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response(null, {
      status: StatusCodes.METHOD_NOT_ALLOWED,
      headers: { Allow: 'GET' }
    })
  }

  const params = (request as RouteRequest).params
  const key = params?.key ?? ''
  const match = VARIANT_FILE_PATTERN.exec(params?.file ?? '')
  const width = match ? Number(match[1]) : 0

  if (!KEY_PATTERN.test(key) || !ALLOWED_WIDTHS.has(width)) {
    return new Response(null, { status: StatusCodes.NOT_FOUND })
  }

  const target = variantPath(key, width)
  const cached = Bun.file(target)

  if (await cached.exists()) {
    return new Response(cached, {
      status: StatusCodes.OK,
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Type': 'image/webp'
      }
    })
  }

  const source = Bun.file(originalPath(key))

  if (!(await source.exists())) {
    return new Response(null, { status: StatusCodes.NOT_FOUND })
  }

  const item = getMediaByKey(key)
  const targetWidth = item ? Math.min(width, item.width) : width
  const data = await source.bytes()
  const encoded = await new Bun.Image(data, { maxPixels: MAX_INPUT_PIXELS })
    .resize(targetWidth)
    .webp({ quality: 80 })
    .bytes()

  mkdirSync(CACHE_DIR, { recursive: true })
  await Bun.write(target, encoded)

  return new Response(Bun.file(target), {
    status: StatusCodes.OK,
    headers: {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Type': 'image/webp'
    }
  })
}

export const mediaRoutes: RouteTable = {
  '/media/:key': serveOriginal,
  '/media/:key/:file': serveVariant
}
