import { sql } from '#database'
import { getCurrentSessionIdHash } from '../shared/auth.ts'

export interface SessionRow {
  id: string
  user_id: string
  created_at: number
  expires_at: number
  user_name: string
  user_handle: string
  user_avatar: string
  user_role: string
  user_is_admin: number
  is_current: boolean
  is_expired: boolean
}

export async function listSessions(filter: string = 'active') {
  const now = Math.floor(Date.now() / 1000)
  const currentHash = getCurrentSessionIdHash()

  const [rows] = await sql<{
    id: string
    user_id: string
    created_at: number
    expires_at: number
    user_name: string
    user_handle: string
    user_avatar: string
    user_role: string
    user_is_admin: number
  }>`
    SELECT
      s.id, s.user_id, s.created_at, s.expires_at,
      u.name AS user_name, u.handle AS user_handle, u.avatar AS user_avatar,
      u.role AS user_role, u.is_admin AS user_is_admin
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    ORDER BY s.created_at DESC
  `

  const all: SessionRow[] = (rows ?? []).map((r) => ({
    ...r,
    is_current: currentHash !== null && r.id === currentHash,
    is_expired: r.expires_at <= now
  }))

  const counts = {
    active: all.filter((s) => !s.is_expired).length,
    expired: all.filter((s) => s.is_expired).length,
    all: all.length
  }

  const sessions = all.filter((s) => {
    if (filter === 'active') return !s.is_expired
    if (filter === 'expired') return s.is_expired
    return true
  })

  return { sessions, counts }
}
