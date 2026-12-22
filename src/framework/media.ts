import { getDb } from '#database'

import path from 'node:path'

export const MEDIA_DIR = path.resolve('data/media')
export const ORIGINALS_DIR = path.join(MEDIA_DIR, 'originals')
export const VARIANTS_DIR = path.join(MEDIA_DIR, 'variants')

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const MAX_INPUT_PIXELS = 40_000_000
const MAX_EDGE = 2560
const RESPONSIVE_WIDTHS = [128, 256, 480, 768, 1280, 1920]
const ALLOWED_FORMATS = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
])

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

interface PreparedVariant {
  data: Uint8Array
  hash: string
  mimeType: string
  format: string
  width: number
  height: number
}

interface PreparedImage {
  mimeType: string
  width: number
  height: number
  variants: PreparedVariant[]
}

export interface SaveMediaOptions {
  file: File
  ownerId?: number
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

function sha256Hex(data: Uint8Array): string {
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

async function prepareImage(
  data: Uint8Array
): Promise<PreparedImage | undefined> {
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

  const clampedWidth = Math.min(metadata.width, MAX_EDGE)
  const widths = RESPONSIVE_WIDTHS.filter((w) => w < clampedWidth)

  widths.push(clampedWidth)

  const variants = await Promise.all(
    widths.map(async (width): Promise<PreparedVariant> => {
      const image = new Bun.Image(data, {
        maxPixels: MAX_INPUT_PIXELS
      })
        .resize(width)
        .webp({ quality: 80 })
      const encoded = await image.bytes()

      return {
        data: encoded,
        hash: sha256Hex(encoded),
        mimeType: 'image/webp',
        format: 'webp',
        width: image.width,
        height: image.height
      }
    })
  )

  return {
    mimeType,
    width: metadata.width,
    height: metadata.height,
    variants
  }
}

function mapMediaRows(rows: MediaRow[]): MediaRecord[] {
  if (!rows.length) {
    return []
  }

  const database = getDb()
  const placeholders = rows.map(() => '?').join(', ')
  const variantRows = database
    .query(
      `
    SELECT id, media_id, hash, mime_type, format, size, width, height
    FROM media_variants
    WHERE media_id IN (${placeholders})
    ORDER BY width ASC
  `
    )
    .all(...rows.map((row) => row.id)) as VariantRow[]

  const variantsByMedia = new Map<number, MediaVariantRecord[]>()

  for (const variant of variantRows) {
    const list = variantsByMedia.get(variant.media_id) ?? []

    list.push({
      id: Number(variant.id),
      hash: variant.hash,
      mimeType: variant.mime_type,
      format: variant.format,
      size: Number(variant.size),
      width: Number(variant.width),
      height: Number(variant.height),
      url: `/media/variants/${variant.hash}.${variant.format}`
    })
    variantsByMedia.set(variant.media_id, list)
  }

  return rows.map((row) => ({
    id: Number(row.id),
    ownerId: Number(row.owner_id),
    filename: row.filename,
    mimeType: row.mime_type,
    originalHash: row.original_hash,
    size: Number(row.size),
    width: Number(row.width),
    height: Number(row.height),
    createdAt: row.created_at,
    originalUrl: `/media/${row.id}/original`,
    variants: variantsByMedia.get(row.id) ?? []
  }))
}

export function getMedia(id: number): MediaRecord | undefined {
  const row = getDb()
    .query(
      `
    SELECT id, owner_id, filename, mime_type, original_hash, size, width, height, created_at
    FROM media
    WHERE id = ?
  `
    )
    .get(id) as MediaRow | undefined

  return row ? mapMediaRows([row])[0] : undefined
}

export function listMedia(ownerId?: number): MediaRecord[] {
  const database = getDb()
  const rows = (
    ownerId === undefined
      ? database
          .query(
            `
          SELECT id, owner_id, filename, mime_type, original_hash, size, width, height, created_at
          FROM media
          ORDER BY id DESC
        `
          )
          .all()
      : database
          .query(
            `
          SELECT id, owner_id, filename, mime_type, original_hash, size, width, height, created_at
          FROM media
          WHERE owner_id = ?
          ORDER BY id DESC
        `
          )
          .all(ownerId)
  ) as MediaRow[]

  return mapMediaRows(rows)
}

export async function saveMedia({
  file,
  ownerId = 0
}: SaveMediaOptions): Promise<MediaRecord | undefined> {
  if (!file.size || file.size > MAX_UPLOAD_BYTES) {
    return undefined
  }

  const database = getDb()
  const data = await file.bytes()
  const digest = sha256Hex(data)
  const existing = database
    .query(
      'SELECT id FROM media WHERE owner_id = ? AND original_hash = ?'
    )
    .get(ownerId, digest) as { id: number } | undefined

  if (existing) {
    return getMedia(Number(existing.id))
  }

  const prepared = await prepareImage(data)

  if (!prepared) {
    return undefined
  }

  await Promise.all([
    Bun.write(path.join(ORIGINALS_DIR, digest), data),
    ...prepared.variants.map((variant) =>
      Bun.write(
        path.join(VARIANTS_DIR, `${variant.hash}.${variant.format}`),
        variant.data
      )
    )
  ])

  const filename = path.basename(file.name || 'upload')
  const insertVariant = database.prepare(
    `
    INSERT INTO media_variants (media_id, hash, mime_type, format, size, width, height)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(hash) DO NOTHING
  `
  )

  const insertMedia = database.transaction(() => {
    const inserted = database
      .query(
        `
      INSERT INTO media (owner_id, filename, mime_type, original_hash, size, width, height)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(owner_id, original_hash) DO NOTHING
      RETURNING id
    `
      )
      .get(
        ownerId,
        filename,
        prepared.mimeType,
        digest,
        data.byteLength,
        prepared.width,
        prepared.height
      ) as { id: number } | undefined

    if (inserted) {
      for (const variant of prepared.variants) {
        insertVariant.run(
          inserted.id,
          variant.hash,
          variant.mimeType,
          variant.format,
          variant.data.byteLength,
          variant.width,
          variant.height
        )
      }

      return inserted.id
    }

    return (
      database
        .query(
          'SELECT id FROM media WHERE owner_id = ? AND original_hash = ?'
        )
        .get(ownerId, digest) as { id: number }
    ).id
  })

  return getMedia(Number(insertMedia()))
}

export async function deleteMedia(id: number): Promise<boolean> {
  const record = getMedia(id)

  if (!record) {
    return false
  }

  const database = getDb()

  database.query('DELETE FROM media WHERE id = ?').run(id)

  const deletions: Promise<void>[] = []
  const stillReferenced = database
    .query('SELECT 1 FROM media WHERE original_hash = ?')
    .get(record.originalHash)

  if (!stillReferenced) {
    deletions.push(
      deleteIfExists(path.join(ORIGINALS_DIR, record.originalHash))
    )
  }

  const hasVariantRef = database.prepare(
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
