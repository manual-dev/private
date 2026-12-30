import { subscribe } from '#context'
import { sql } from '#database'
import { Form } from '#ui'
import * as api from './api.ts'
import Button from '../Button/index.tsx'

export const route = '/database/run'

interface ExampleRow {
  id: number
  message: string
  created_at: string
}

export default async () => {
  subscribe('database')
  const [rows, err] = await sql<ExampleRow>`
    SELECT id, message, created_at
    FROM database_examples
    ORDER BY id DESC
  `

  return (
    <section>
      <p>
        <a href='/database'>← database</a>

        <Button />
      </p>
      <h1>rqlite with a form</h1>
      <p>the form inserts a row, then redirects back to this list.</p>
      <Form action={api.addRow}>
        <label>
          message
          <input
            name='message'
            required
          />
        </label>
        <button>add row</button>
      </Form>
      <h2>rows</h2>
      {err ? (
        <p>database error: {err.message}</p>
      ) : (
        <ol>
          {rows.map((row) => (
            <li key={row.id}>
              {row.message} <small>· {row.created_at}</small>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
