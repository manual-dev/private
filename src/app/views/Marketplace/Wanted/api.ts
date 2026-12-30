import { RecordId, getSession, idStr, surql } from '#database'

export interface WantedSeller {
  id: string
  name: string
}

export async function listWantedSellers(): Promise<
  Record<string, WantedSeller>
> {
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; name: string }>]>(surql`
      SELECT id, name FROM user
    `)
    .collect()

  const out: Record<string, WantedSeller> = {}
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    out[id] = { id, name: row.name ?? '' }
  }
  return out
}
