import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

export interface AsideMember {
  id: string
  name: string
}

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
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; name: string }>]>(surql`
      SELECT id, name FROM ${new RecordId('user', cleanId)} LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  return row ? { id: idStr(row.id), name: row.name } : null
}

export async function listAsideEvents(): Promise<
  AsideEventSummary[]
> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          title: string
          format: 'virtual' | 'physical' | 'hybrid'
        }>
      ]
    >(surql`SELECT id, title, format FROM event ORDER BY starts_at ASC`)
    .collect()
  return (rows ?? []).map((r) => ({
    id: idStr(r.id),
    title: r.title,
    format: r.format ?? 'virtual'
  }))
}

export async function listAsideRsvps(): Promise<
  Record<string, string>
> {
  const user = await getCurrentUser()
  if (!user) return {}
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId; status: string }>]>(surql`
      SELECT out, status FROM attends
      WHERE in = ${new RecordId('user', user.id)} AND record::tb(out) = 'event'
    `)
    .collect()
  const out: Record<string, string> = {}
  for (const row of rows ?? []) {
    out[idStr(row.out)] = row.status
  }
  return out
}
