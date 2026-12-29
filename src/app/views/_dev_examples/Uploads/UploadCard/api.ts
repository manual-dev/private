import { publish } from '#context'
import { sql } from '#database'
import { deleteUpload } from '#uploads'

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
