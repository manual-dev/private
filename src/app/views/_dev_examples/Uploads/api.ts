import { publish } from '#context'
import { sql, transaction } from '#database'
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

  const savedFiles = (
    await Promise.all(
      files.map(async (file) => ({
        file,
        saved: await upload(file)
      }))
    )
  ).filter(
    (entry): entry is { file: File; saved: NonNullable<typeof entry.saved> } =>
      entry.saved !== undefined
  )

  if (!savedFiles.length) {
    return
  }

  const [, err] = await transaction(async () => {
    for (const { file, saved } of savedFiles) {
      await sql`
        INSERT INTO uploads (key, filename, mime_type, size, width, height)
        VALUES (
          ${saved.key},
          ${path.basename(file.name || 'upload')},
          ${saved.mimeType},
          ${saved.size},
          ${saved.width ?? null},
          ${saved.height ?? null}
        )
        ON CONFLICT(key) DO NOTHING
      `
    }
  })

  if (err) {
    return
  }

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

  const [rows, readErr] = await sql<{ key: string }>`
    SELECT key FROM uploads WHERE id = ${id}
  `

  if (readErr) {
    return
  }

  const [row] = rows

  if (row) {
    const [, deleteErr] = await sql`
      DELETE FROM uploads WHERE id = ${id}
    `

    if (deleteErr) {
      return
    }

    await deleteUpload(row.key)
  }

  publish('uploads')
}
