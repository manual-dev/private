import { db } from '#database'

export function echo({ data }) {
  const { version } = db!
    .query('SELECT sqlite_version() AS version')
    .get() as {
    version: string
  }

  return Response.json({
    message: data.message,
    sqliteVersion: version
  })
}
