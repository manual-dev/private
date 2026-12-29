import { sql } from '#database'

export interface PaletteEvent {
  id: string
  title: string
  format: 'virtual' | 'physical' | 'hybrid'
  topic: string
  city: string | null
}

export async function listPaletteEvents(): Promise<PaletteEvent[]> {
  const [rows, err] = await sql<PaletteEvent>`
    SELECT id, title, format, topic, city
    FROM events_items
    ORDER BY start_iso ASC
  `
  if (err) {
    throw err
  }
  return rows
}
