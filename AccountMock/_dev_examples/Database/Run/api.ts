import { publish } from '#context'
import { sql } from '#database'

export async function addRow({ data }) {
  const [, err] = await sql`
    INSERT INTO database_examples (message)
    VALUES (${data.message})
  `

  if (err) {
    return
  }

  publish('database')
}
