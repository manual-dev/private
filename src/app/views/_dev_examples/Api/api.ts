import { sql } from '#database'

export async function echo({ data }) {
  const [rows, err] = await sql<{ version: string }>`
    SELECT sqlite_version() AS version
  `

  if (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }

  const [row] = rows

  return Response.json({
    message: data.message,
    sqliteVersion: row?.version ?? ''
  })
}
