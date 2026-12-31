import { RecordId, getSession, idStr, raw, surql } from '#database'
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

  const currentJti = getCurrentSessionIdHash()
  if (currentJti && sessionId === currentJti) {
    return redirectWithNotice('/admin/sessions', {
      error:
        'Use Sign out in your account menu to end your current session.'
    })
  }

  const db = await getSession()
  const [updated] = await db
    .query<[Array<{ id: string; userId: string }>]>(surql`
      UPDATE auth_session SET revoked_at = time::now()
      WHERE (jti = ${sessionId} OR id = ${new RecordId('auth_session', idStr(sessionId))})
        AND revoked_at = NONE
      RETURN record::id(id) AS id, record::id(user) AS userId
    `)
    .collect()

  if (!updated || updated.length === 0) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Session was already ended or not found.'
    })
  }

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked',
    category: 'sessions',
    targetType: 'session',
    targetId: sessionId.slice(0, 12),
    targetLabel: sessionId.slice(0, 12),
    summary: `Ended signed-in session for @${updated[0]!.userId}.`
  })

  return redirectWithNotice('/admin/sessions', {
    saved: 'Session ended.'
  })
}

export async function purgeExpiredSessionsAction(): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Administrator access required.'
    })
  }

  const db = await getSession()
  const [deleted] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      DELETE auth_session
      WHERE expires_at <= time::now()
      RETURN BEFORE
    `)
    .collect()

  const removed = deleted?.length ?? 0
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

  const currentJti = getCurrentSessionIdHash()
  if (!currentJti) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Could not identify current session.'
    })
  }

  const db = await getSession()
  const [revoked] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      UPDATE auth_session SET revoked_at = time::now()
      WHERE jti != ${currentJti}
        AND revoked_at = NONE
        AND expires_at > time::now()
      RETURN id
    `)
    .collect()

  const removed = revoked?.length ?? 0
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

export async function listSessions(filter: string = 'active') {
  const currentJti = getCurrentSessionIdHash() ?? ''
  const db = await getSession()
  const filterCond =
    filter === 'active'
      ? 'revoked_at = NONE AND expires_at > time::now()'
      : filter === 'expired'
        ? '(revoked_at != NONE OR expires_at <= time::now())'
        : 'true'

  const [sessions, countRows] = await db
    .query<
      [
        SessionRow[],
        Array<{ active: number; expired: number; all: number }>
      ]
    >(surql`
      SELECT
        jti AS id,
        record::id(user) AS user_id,
        <string> created_at AS created_at,
        <string> expires_at AS expires_at,
        user.name ?? 'Member' AS user_name,
        user.handle ?? '' AS user_handle,
        user.avatar ?? '' AS user_avatar,
        user.role ?? 'Member' AS user_role,
        user.is_admin ?? false AS user_is_admin,
        (${currentJti} != '' AND jti = ${currentJti}) AS is_current,
        (revoked_at != NONE OR expires_at <= time::now()) AS is_expired
      FROM auth_session
      WHERE ${raw(filterCond)}
      ORDER BY created_at DESC
      LIMIT 100;
      SELECT
        count(revoked_at = NONE AND expires_at > time::now()) AS active,
        count(revoked_at != NONE OR expires_at <= time::now()) AS expired,
        count() AS all
      FROM auth_session
      GROUP ALL;
    `)
    .collect()

  return {
    sessions: sessions ?? [],
    counts: countRows?.[0] ?? { active: 0, expired: 0, all: 0 }
  }
}
