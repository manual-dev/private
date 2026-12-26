import { sql } from '#database'

export const route = '/database'

export default async () => {
  const [rows, err] = await sql<{ version: string }>`
    SELECT sqlite_version() AS version
  `
  const [row] = rows ?? []

  return (
    <>
      <h1>database</h1>
      <button>outside</button>
      <p>
        {err
          ? `database error: ${err.message}`
          : `sqlite version: ${row?.version ?? ''}`}
      </p>

      <p>
        <a href='/'>show home</a>
      </p>

      <p>
        <a href='/database/rows'>show rows from a query</a>
      </p>
      <p>
        <a href='/database/run'>try a query with a form</a>
      </p>
      <p>
        <a href='/rqlite-demo'>open rqlite playground</a>
      </p>
    </>
  )
}
