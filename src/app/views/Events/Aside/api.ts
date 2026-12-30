import { sql } from '#database'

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
  const [rows, err] = await sql<AsideMember>`
    SELECT id, name FROM users WHERE id = ${id} LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows[0] ?? null
}

export async function listAsideEvents(): Promise<
  AsideEventSummary[]
> {
  const [rows, err] = await sql<AsideEventSummary>`
    SELECT id, title, format FROM events_items ORDER BY start_iso ASC
  `
  if (err) {
    throw err
  }
  return rows
}

export async function listAsideRsvps(): Promise<
  Record<string, string>
> {
  const [rows, err] = await sql<AsideRsvp>`
    SELECT event_id, status FROM events_rsvps
  `
  if (err) {
    throw err
  }
  const out: Record<string, string> = {}
  for (const row of rows) {
    out[row.event_id] = row.status
  }
  return out
}
