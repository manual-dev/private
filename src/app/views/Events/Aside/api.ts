import { asRoot, rawId, recordId, surql, surqlOne } from '#database'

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
  const [row, err] = await surqlOne<{ id: unknown; name: string }>`
    SELECT id, name FROM ${recordId('user', id)} LIMIT 1
  `
  if (err) {
    throw err
  }
  return row ? { id: rawId(row.id), name: row.name } : null
}

export async function listAsideEvents(): Promise<
  AsideEventSummary[]
> {
  const [rows, err] = await surql<{
    id: unknown
    title: string
    format: 'virtual' | 'physical' | 'hybrid'
  }>`
    SELECT id, title, format FROM event ORDER BY start_iso ASC
  `
  if (err) {
    throw err
  }
  return rows.map((r) => ({
    id: rawId(r.id),
    title: r.title,
    format: r.format ?? 'virtual'
  }))
}

export async function listAsideRsvps(): Promise<
  Record<string, string>
> {
  const [rows, err] = await asRoot(() =>
    surql<{ out: unknown; status: string }>`
      SELECT out, status FROM attends WHERE record::tb(out) = 'event'
    `
  )
  if (err) {
    throw err
  }
  const out: Record<string, string> = {}
  for (const row of rows) {
    out[rawId(row.out)] = row.status
  }
  return out
}
