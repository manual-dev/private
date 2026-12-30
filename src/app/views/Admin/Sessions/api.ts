import { sql } from '#database'
import { requireAdmin } from '../../../lib/auth.ts'
import { logAuditEvent, redirectWithNotice } from '../shared/audit.ts'
import { getCurrentSessionIdHash } from '../shared/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function revokeSessionAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Administrator access required.'
    })
  }

  const sessionId =
    typeof data.session_id === 'string' ? data.session_id.trim() : ''
  if (!sessionId) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Missing session ID.'
    })
  }

  const currentHash = getCurrentSessionIdHash()
  if (currentHash && sessionId === currentHash) {
    return redirectWithNotice('/admin/sessions', {
      error:
        'Use Sign out in your account menu to end your current session.'
    })
  }

  const [rows] = await sql<{ id: string; handle: string }>`
    SELECT s.id, u.handle
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ${sessionId}
    LIMIT 1
  `
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/sessions', {
      saved: 'Session was already ended.'
    })
  }

  await sql`DELETE FROM sessions WHERE id = ${sessionId}`

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked',
    category: 'sessions',
    targetType: 'session',
    targetId: target.id.slice(0, 12),
    targetLabel: target.handle,
    summary: `Signed out a session for ${target.handle}.`
  })

  return redirectWithNotice('/admin/sessions', {
    saved: `Ended session for ${target.handle}.`
  })
}

export async function purgeExpiredSessionsAction(): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Administrator access required.'
    })
  }

  const now = Math.floor(Date.now() / 1000)
  const [rows] = await sql<{ c: number }>`
    SELECT COUNT(*) AS c FROM sessions WHERE expires_at <= ${now}
  `
  const removed = Number(rows?.[0]?.c ?? 0)
  await sql`DELETE FROM sessions WHERE expires_at <= ${now}`

  await logAuditEvent({
    actor: admin,
    action: 'session.purged_expired',
    category: 'sessions',
    targetType: 'sessions',
    targetId: 'expired',
    targetLabel: 'Expired sessions',
    summary: `Cleared ${removed} expired session${removed === 1 ? '' : 's'}.`,
    metadata: { removed }
  })

  return redirectWithNotice('/admin/sessions', {
    saved: `Cleared ${removed} expired session${removed === 1 ? '' : 's'}.`
  })
}

export async function revokeAllOtherSessionsAction(): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Administrator access required.'
    })
  }

  const currentHash = getCurrentSessionIdHash()
  if (!currentHash) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Could not identify current session.'
    })
  }

  const [rows] = await sql<{ c: number }>`
    SELECT COUNT(*) AS c FROM sessions WHERE id != ${currentHash}
  `
  const removed = Number(rows?.[0]?.c ?? 0)
  await sql`DELETE FROM sessions WHERE id != ${currentHash}`

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked_others',
    category: 'security',
    targetType: 'sessions',
    targetId: 'others',
    targetLabel: 'Other sessions',
    summary: `Signed out ${removed} other session${removed === 1 ? '' : 's'}.`,
    metadata: { removed }
  })

  return redirectWithNotice('/admin/sessions', {
    saved: `Signed out ${removed} other session${removed === 1 ? '' : 's'}.`
  })
}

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
    if (filter === 'active') {
      return !s.is_expired
    }
    if (filter === 'expired') {
      return s.is_expired
    }
    return true
  })

  return { sessions, counts }
}
