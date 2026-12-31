import { getOrm, idStr } from '#db'
import type { UserSummary } from '#db'

export type WantedSeller = Pick<UserSummary, 'id' | 'name'>

export async function listWantedSellers(): Promise<
  Record<string, WantedSeller>
> {
  const db = await getOrm()
  const rows = await db
    .select('user')
    .return((u) => ({ id: u.id, name: u.name }))

  const out: Record<string, WantedSeller> = {}
  for (const row of rows) {
    const id = idStr(row.id)
    out[id] = { id, name: row.name ?? '' }
  }
  return out
}
