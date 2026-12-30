import { rawId, surql } from '#database'

export interface WantedSeller {
  id: string
  name: string
}

export async function listWantedSellers(): Promise<
  Record<string, WantedSeller>
> {
  const [rows, err] = await surql<{ id: unknown; name: string }>`
    SELECT id, name FROM user
  `
  if (err) {
    throw err
  }
  const out: Record<string, WantedSeller> = {}
  for (const row of rows) {
    const id = rawId(row.id)
    out[id] = { id, name: row.name }
  }
  return out
}
