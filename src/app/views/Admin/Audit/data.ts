import { sql } from '#database'

import type { AuditEntry } from '../shared/audit.ts'

export async function listAuditEntries(filters: { q?: string; category?: string }) {
  const q = (filters.q ?? '').trim().toLowerCase()
  const category = filters.category ?? 'all'

  const [rows] = await sql<AuditEntry>`
    SELECT
      id, actor_id, actor_name, actor_handle, action, category,
      target_type, target_id, target_label, summary, metadata, created_at
    FROM admin_audit_logs
    ORDER BY created_at DESC
    LIMIT 200
  `

  const all = rows ?? []
  const counts: Record<string, number> = { all: all.length }
  for (const row of all) {
    counts[row.category] = (counts[row.category] ?? 0) + 1
  }

  const entries = all.filter((row) => {
    if (category !== 'all' && row.category !== category) return false
    if (q) {
      const hay = `${row.actor_name} ${row.actor_handle} ${row.target_label} ${row.summary}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return { entries, counts, total: all.length }
}
