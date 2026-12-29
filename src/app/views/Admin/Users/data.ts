import { sql } from '#database'

import type { AuditEntry } from '../shared/audit.ts'

export interface MemberRow {
  id: string
  email: string
  name: string
  handle: string
  role: string
  avatar: string
  location: string
  tz: string
  joined: string
  verified: number
  is_admin: number
  status: string
  created_at: number
  last_seen_at: number | null
  active_sessions: number
}

export async function listMembers(filters: {
  q?: string
  status?: string
  sort?: string
}) {
  const now = Math.floor(Date.now() / 1000)
  const q = (filters.q ?? '').trim().toLowerCase()
  const status = filters.status ?? 'all'
  const sort = filters.sort ?? 'name'

  const [rows] = await sql<MemberRow>`
    SELECT
      u.id, u.email, u.name, u.handle, u.role, u.avatar, u.location, u.tz,
      u.joined, u.verified, u.is_admin, u.status, u.created_at, u.last_seen_at,
      (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ${now}) AS active_sessions
    FROM users u
    ORDER BY
      CASE WHEN ${sort} = 'newest' THEN -u.created_at ELSE 0 END ASC,
      CASE WHEN ${sort} = 'seen' THEN -COALESCE(u.last_seen_at, 0) ELSE 0 END ASC,
      u.name ASC
  `

  const all = rows ?? []
  const counts = {
    all: all.length,
    active: all.filter((u) => u.status === 'active').length,
    admins: all.filter((u) => u.is_admin === 1).length,
    suspended: all.filter((u) => u.status === 'suspended').length
  }

  const members = all.filter((user) => {
    if (status === 'active' && user.status !== 'active') return false
    if (status === 'admins' && user.is_admin !== 1) return false
    if (status === 'suspended' && user.status !== 'suspended') return false
    if (q) {
      const hay = `${user.name} ${user.handle} ${user.email} ${user.role} ${user.location}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return { members, counts }
}

export async function getMemberDetail(userId: string) {
  const now = Math.floor(Date.now() / 1000)
  const [[userRows], [sessionRows], [auditRows]] = await Promise.all([
    sql<MemberRow>`
      SELECT
        u.id, u.email, u.name, u.handle, u.role, u.avatar, u.location, u.tz,
        u.joined, u.verified, u.is_admin, u.status, u.created_at, u.last_seen_at,
        (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ${now}) AS active_sessions
      FROM users u
      WHERE u.id = ${userId}
      LIMIT 1
    `,
    sql<{ id: string; created_at: number; expires_at: number }>`
      SELECT id, created_at, expires_at
      FROM sessions
      WHERE user_id = ${userId} AND expires_at > ${now}
      ORDER BY created_at DESC
    `,
    sql<AuditEntry>`
      SELECT
        id, actor_id, actor_name, actor_handle, action, category,
        target_type, target_id, target_label, summary, metadata, created_at
      FROM admin_audit_logs
      WHERE target_type = 'user' AND target_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 10
    `
  ])

  const member = userRows?.[0] ?? null
  if (!member) return null
  return {
    member,
    sessions: sessionRows ?? [],
    history: auditRows ?? []
  }
}
