import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { UserSummary } from '#db'

export type AsideMember = Pick<UserSummary, 'id' | 'name'>

export interface AsideEventSummary {
  id: string
  title: string
  format: 'virtual' | 'physical' | 'hybrid'
}

export interface AsideRsvp {
  event_id: string
  status: string
}

export async function getAsideHost(
  id: string
): Promise<AsideMember | null> {
  const cleanId = idStr(id)
  if (!cleanId) return null
  const db = await getOrm()
  const [row] = await db
    .select(new RecordId('user', cleanId))
    .return((u) => ({ id: u.id, name: u.name }))
  return row ? { id: idStr(row.id), name: row.name } : null
}

export async function listAsideEvents(): Promise<
  AsideEventSummary[]
> {
  const db = await getOrm()
  const rows = await db
    .select('event')
    .orderBy('starts_at', 'ASC')
    .return((e) => ({ id: e.id, title: e.title, format: e.format }))
  return rows.map((r) => ({
    id: idStr(r.id),
    title: r.title,
    format:
      r.format === 'physical' || r.format === 'hybrid'
        ? r.format
        : 'virtual'
  }))
}

export async function listAsideRsvps(): Promise<
  Record<string, string>
> {
  const user = await getCurrentUser()
  if (!user) return {}
  const db = await getOrm()
  const rows = await db
    .select('attends')
    .where((e) => e.in.eq(new RecordId('user', user.id)))
    .return((e) => ({ out: e.out, status: e.status }))
  const out: Record<string, string> = {}
  for (const row of rows) {
    out[idStr(row.out)] = row.status
  }
  return out
}
