import { sql } from '#database'

export interface WantedSeller {
  id: string
  name: string
}

export async function listWantedSellers(): Promise<Record<string, WantedSeller>> {
  const [rows, err] = await sql<{ id: string; name: string }>`
    SELECT id, name FROM marketplace_sellers
  `
  if (err) {
    throw err
  }
  const out: Record<string, WantedSeller> = {}
  for (const row of rows) {
    out[row.id] = { id: row.id, name: row.name }
  }
  return out
}
