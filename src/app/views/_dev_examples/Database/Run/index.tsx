import { subscribe } from '#context'
import { db } from '#database'
import { Form } from '#ui'
import { addRow } from './api.ts'
import Button from '../Button/index.tsx'

export const route = '/database/run'

function getRows() {
  return db!
    .query(
      `
    SELECT id, message, created_at
    FROM database_examples
    ORDER BY id DESC
  `
    )
    .all() as { id: number; message: string; created_at: string }[]
}

export default () => {
  subscribe('database')
  const rows = getRows()

  return (
    <section>
      <p>
        <a href='/database'>← database</a>

        <Button />
      </p>
      <h1>bun sqlite with a form</h1>
      <p>the form inserts a row, then redirects back to this list.</p>
      <Form action={addRow}>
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
      <ol>
        {rows.map((row) => (
          <li key={row.id}>
            {row.message} <small>· {row.created_at}</small>
          </li>
        ))}
      </ol>
    </section>
  )
}
