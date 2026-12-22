import { getDb } from '#database'

import { mkdirSync } from 'node:fs'
import path from 'node:path'

export const MEDIA_DIR = path.resolve('data/media')
export const ORIGINALS_DIR = path.join(MEDIA_DIR, 'originals')
export const VARIANTS_DIR = path.join(MEDIA_DIR, 'variants')

export function ensureMediaDirs(): void {
  mkdirSync(ORIGINALS_DIR, { recursive: true })
  mkdirSync(VARIANTS_DIR, { recursive: true })
}

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const MAX_INPUT_PIXELS = 40_000_000
const MAX_EDGE = 2560
const RESPONSIVE_WIDTHS = [128, 256, 480, 768, 1280, 1920]
const ALLOWED_FORMATS = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
])
const MEDIA_COLUMNS =
  'id, owner_id, filename, mime_type, original_hash, size, width, height, created_at'

export interface MediaVariantRecord {
  id: number
  hash: string
  mimeType: string
  format: string
  size: number
  width: number
  height: number
  url: string
}

export interface MediaRecord {
  id: number
  ownerId: number
  filename: string
  mimeType: string
  originalHash: string
  size: number
  width: number
  height: number
  createdAt: string
  originalUrl: string
  variants: MediaVariantRecord[]
}

interface MediaRow {
  id: number
  owner_id: number
  filename: string
  mime_type: string
  original_hash: string
  size: number
  width: number
  height: number
  created_at: string
}

interface VariantRow {
  id: number
  media_id: number
  hash: string
  mime_type: string
  format: string
  size: number
  width: number
  height: number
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

function mapMediaRows(rows: MediaRow[]): MediaRecord[] {
  if (!rows.length) {
    return []
  }

  const placeholders = rows.map(() => '?').join(', ')
  const variantRows = getDb()
    .query(
      `SELECT id, media_id, hash, mime_type, format, size, width, height
       FROM media_variants
       WHERE media_id IN (${placeholders})
       ORDER BY width ASC`
    )
    .all(...rows.map((row) => row.id)) as VariantRow[]

  const byMedia = new Map<number, MediaVariantRecord[]>()

  for (const row of variantRows) {
    const list = byMedia.get(row.media_id) ?? []

    list.push({
      id: row.id,
      hash: row.hash,
      mimeType: row.mime_type,
      format: row.format,
      size: row.size,
      width: row.width,
      height: row.height,
      url: `/media/variants/${row.hash}.${row.format}`
    })
    byMedia.set(row.media_id, list)
  }

  return rows.map((row) => ({
    id: row.id,
    ownerId: row.owner_id,
    filename: row.filename,
    mimeType: row.mime_type,
    originalHash: row.original_hash,
    size: row.size,
    width: row.width,
    height: row.height,
    createdAt: row.created_at,
    originalUrl: `/media/${row.id}/original`,
    variants: byMedia.get(row.id) ?? []
  }))
}

export function getMedia(id: number): MediaRecord | undefined {
  const row = getDb()
    .query(`SELECT ${MEDIA_COLUMNS} FROM media WHERE id = ?`)
    .get(id) as MediaRow | undefined

  return row ? mapMediaRows([row])[0] : undefined
}

export function listMedia(ownerId?: number): MediaRecord[] {
  const db = getDb()
  const rows = (
    ownerId === undefined
      ? db
          .query(
            `SELECT ${MEDIA_COLUMNS} FROM media ORDER BY id DESC`
          )
          .all()
      : db
          .query(
            `SELECT ${MEDIA_COLUMNS} FROM media WHERE owner_id = ? ORDER BY id DESC`
          )
          .all(ownerId)
  ) as MediaRow[]

  return mapMediaRows(rows)
}

export async function saveMedia({
  file,
  ownerId = 0
}: {
  file: File
  ownerId?: number
}): Promise<MediaRecord | undefined> {
  if (!file.size || file.size > MAX_UPLOAD_BYTES) {
    return undefined
  }

  const db = getDb()
  const data = await file.bytes()
  const digest = sha256(data)
  const existing = db
    .query(
      'SELECT id FROM media WHERE owner_id = ? AND original_hash = ?'
    )
    .get(ownerId, digest) as { id: number } | undefined

  if (existing) {
    return getMedia(existing.id)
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

  const maxWidth = Math.min(metadata.width, MAX_EDGE)
  const widths = [
    ...RESPONSIVE_WIDTHS.filter((w) => w < maxWidth),
    maxWidth
  ]

  const variants = await Promise.all(
    widths.map(async (width) => {
      const image = new Bun.Image(data, {
        maxPixels: MAX_INPUT_PIXELS
      })
        .resize(width)
        .webp({ quality: 80 })
      const encoded = await image.bytes()

      return {
        data: encoded,
        hash: sha256(encoded),
        width: image.width,
        height: image.height
      }
    })
  )

  await Promise.all([
    Bun.write(path.join(ORIGINALS_DIR, digest), data),
    ...variants.map((variant) =>
      Bun.write(
        path.join(VARIANTS_DIR, `${variant.hash}.webp`),
        variant.data
      )
    )
  ])

  const filename = path.basename(file.name || 'upload')
  const insertVariant = db.prepare(
    `INSERT INTO media_variants (media_id, hash, mime_type, format, size, width, height)
     VALUES (?, ?, 'image/webp', 'webp', ?, ?, ?)
     ON CONFLICT(hash) DO NOTHING`
  )

  const id = db.transaction(() => {
    const inserted = db
      .query(
        `INSERT INTO media (owner_id, filename, mime_type, original_hash, size, width, height)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(owner_id, original_hash) DO NOTHING
         RETURNING id`
      )
      .get(
        ownerId,
        filename,
        mimeType,
        digest,
        data.byteLength,
        metadata.width,
        metadata.height
      ) as { id: number } | undefined

    if (inserted) {
      for (const variant of variants) {
        insertVariant.run(
          inserted.id,
          variant.hash,
          variant.data.byteLength,
          variant.width,
          variant.height
        )
      }

      return inserted.id
    }

    return (
      db
        .query(
          'SELECT id FROM media WHERE owner_id = ? AND original_hash = ?'
        )
        .get(ownerId, digest) as { id: number }
    ).id
  })()

  return getMedia(id)
}

export async function deleteMedia(id: number): Promise<boolean> {
  const record = getMedia(id)

  if (!record) {
    return false
  }

  const db = getDb()

  db.query('DELETE FROM media WHERE id = ?').run(id)

  const deletions: Promise<void>[] = []

  if (
    !db
      .query('SELECT 1 FROM media WHERE original_hash = ?')
      .get(record.originalHash)
  ) {
    deletions.push(
      deleteIfExists(path.join(ORIGINALS_DIR, record.originalHash))
    )
  }

  const hasVariantRef = db.prepare(
    'SELECT 1 FROM media_variants WHERE hash = ?'
  )

  for (const variant of record.variants) {
    if (!hasVariantRef.get(variant.hash)) {
      deletions.push(
        deleteIfExists(
          path.join(VARIANTS_DIR, `${variant.hash}.${variant.format}`)
        )
      )
    }
  }

  await Promise.all(deletions)

  return true
}
