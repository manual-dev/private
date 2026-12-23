import { publish } from '#context'
import { getDb } from '#database'
import { deleteUpload, upload } from '#uploads'

import path from 'node:path'

export async function uploadFile({
  data
}: {
  data: Record<string, FormDataEntryValue | FormDataEntryValue[]>
}) {
  const raw = Array.isArray(data.file) ? data.file : [data.file]
  const files = raw.filter(
    (entry): entry is File => entry instanceof File && entry.size > 0
  )

  if (!files.length) {
    return
  }

  const insert = getDb().prepare(
    `INSERT INTO uploads (key, filename, mime_type, size, width, height)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(key) DO NOTHING`
  )

  await Promise.all(
    files.map(async (file) => {
      const saved = await upload(file)

      if (!saved) {
        return
      }

      insert.run(
        saved.key,
        path.basename(file.name || 'upload'),
        saved.mimeType,
        saved.size,
        saved.width ?? null,
        saved.height ?? null
      )
    })
  )

  publish('uploads')
}

export async function removeUpload({
  data
}: {
  data: Record<string, FormDataEntryValue | FormDataEntryValue[]>
}) {
  const id = Number(data.id)

  if (!Number.isInteger(id) || id <= 0) {
    return
  }

  const deleted = getDb()
    .query('DELETE FROM uploads WHERE id = ? RETURNING key')
    .get(id) as { key: string } | undefined

  if (deleted) {
    await deleteUpload(deleted.key)
  }

  publish('uploads')
}
