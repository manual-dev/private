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

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked',
    category: 'sessions',
    targetType: 'session',
    targetId: sessionId.slice(0, 12),
    targetLabel: sessionId.slice(0, 12),
    summary: 'Sessions are managed via stateless SurrealDB JWT tokens.'
  })

  return redirectWithNotice('/admin/sessions', {
    saved: 'Session revocation is managed via JWT expiration.'
  })
}

export async function purgeExpiredSessionsAction(): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Administrator access required.'
    })
  }

  const removed = 0
  await logAuditEvent({
    actor: admin,
    action: 'session.purged_expired',
    category: 'sessions',
    targetType: 'sessions',
    targetId: 'expired',
    targetLabel: 'Expired sessions',
    summary: `Cleared ${removed} expired sessions.`,
    metadata: { removed }
  })

  return redirectWithNotice('/admin/sessions', {
    saved: 'Cleared 0 expired sessions.'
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

  const removed = 0
  await logAuditEvent({
    actor: admin,
    action: 'session.revoked_others',
    category: 'security',
    targetType: 'sessions',
    targetId: 'others',
    targetLabel: 'Other sessions',
    summary: `Signed out ${removed} other sessions.`,
    metadata: { removed }
  })

  return redirectWithNotice('/admin/sessions', {
    saved: 'Signed out 0 other sessions.'
  })
}

export interface SessionRow {
  id: string
  user_id: string
  created_at: string
  expires_at: string
  user_name: string
  user_handle: string
  user_avatar: string
  user_role: string
  user_is_admin: boolean
  is_current: boolean
  is_expired: boolean
}

export async function listSessions(_filter: string = 'active') {
  return {
    sessions: [] as SessionRow[],
    counts: { active: 0, expired: 0, all: 0 }
  }
}
