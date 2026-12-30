import { appConfig } from './config.ts'
import {
  getImageproxyConfig,
  IMAGE_DEFAULT_QUALITY,
  purgeImageproxyCache,
  roundImageSize
} from './imageproxy.ts'

import { mkdirSync, renameSync, rmSync } from 'node:fs'
import path from 'node:path'

export const UPLOADS_DIR = path.resolve(appConfig.uploadsDir)
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const MAX_REQUEST_BODY_SIZE = MAX_UPLOAD_BYTES * 10 + 65_536
export const UPLOAD_WIDTHS = [
  100, 200, 400, 800, 1200, 1600, 2000
] as const
export const RESIZABLE_KEY_PATTERN =
  /^[a-f0-9]{64}\.(?:jpg|png|webp)$/

const MAX_INPUT_PIXELS = 40_000_000
const IMAGE_EXTENSIONS: Record<string, string> = {
  jpeg: 'jpg',
  jpg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif'
}
const KEY_PATTERN = /^[a-f0-9]{64}\.[a-z0-9]{1,10}$/
const EXT_PATTERN = /^[a-z0-9]{1,10}$/

export interface UploadedFile {
  key: string
  url: string
  mimeType: string
  size: number
  width?: number
  height?: number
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

async function writeFileAtomic(
  dir: string,
  target: string,
  data: Uint8Array
): Promise<void> {
  mkdirSync(dir, { recursive: true })
  const tempPath = `${target}.${crypto.randomUUID()}.tmp`

  try {
    await Bun.write(tempPath, data)
    renameSync(tempPath, target)
  } catch (error) {
    rmSync(tempPath, { force: true })
    throw error
  }
}

export function uploadUrl(
  key: string,
  width?: number,
  height?: number
): string {
  if (width === undefined && height === undefined) {
    return `/uploads/${key}`
  }

  return `/${roundImageSize(width ?? 0)}x${roundImageSize(height ?? 0)},jpeg,q${IMAGE_DEFAULT_QUALITY}/${key}`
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
    await writeFileAtomic(UPLOADS_DIR, target, data)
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
  const { cacheDir, baseUrl } = getImageproxyConfig(UPLOADS_DIR)
  let deleted = false

  try {
    await Bun.file(target).delete()
    deleted = true
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error
    }
  }

  const purged = RESIZABLE_KEY_PATTERN.test(key)
    ? purgeImageproxyCache(cacheDir, baseUrl, key)
    : 0

  return deleted || purged > 0
}
