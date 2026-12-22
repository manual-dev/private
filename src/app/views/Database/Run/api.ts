import { publish } from '#context'
import { db } from '#database'

export function addRow({ data }) {
  db!
    .query(
      `
    INSERT INTO database_examples (message)
    VALUES (?)
  `
    )
    .run(data.message)

  publish('database')
}
