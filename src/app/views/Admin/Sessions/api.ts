import { RecordId, getSession, idStr, surql } from '#database'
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
    .query<[Array<{ id: RecordId; user: RecordId }>]>(surql`
      UPDATE auth_session SET revoked_at = time::now()
      WHERE (jti = ${sessionId} OR id = ${new RecordId('auth_session', idStr(sessionId))})
        AND revoked_at = NONE
      RETURN id, user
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
    summary: `Ended signed-in session for @${idStr(updated[0]!.user)}.`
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
  // Only delete sessions past expires_at (JWT exp or TTL already expired).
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
  const currentJti = getCurrentSessionIdHash()
  const db = await getSession()
  const [rows, activeCnt, expiredCnt, allCnt] = await db
    .query<
      [
        Array<{
          id: RecordId
          jti: string
          user: RecordId
          created_at: string | Date
          expires_at: string | Date
          revoked_at: string | Date | null
          user_name: string
          user_handle: string
          user_avatar: string
          user_role: string
          user_is_admin: boolean
        }>,
        { c: number }[],
        { c: number }[],
        { c: number }[]
      ]
    >(surql`
      SELECT
        id, jti, user, created_at, expires_at, revoked_at,
        user.name AS user_name,
        user.handle AS user_handle,
        user.avatar AS user_avatar,
        user.role AS user_role,
        user.is_admin AS user_is_admin
      FROM auth_session
      WHERE (
        ${filter} = 'all'
        OR (${filter} = 'active' AND revoked_at = NONE AND expires_at > time::now())
        OR (${filter} = 'expired' AND (revoked_at != NONE OR expires_at <= time::now()))
      )
      ORDER BY created_at DESC
      LIMIT 100;
      SELECT count() AS c FROM auth_session WHERE revoked_at = NONE AND expires_at > time::now() GROUP ALL;
      SELECT count() AS c FROM auth_session WHERE revoked_at != NONE OR expires_at <= time::now() GROUP ALL;
      SELECT count() AS c FROM auth_session GROUP ALL;
    `)
    .collect()

  const now = Date.now()
  const sessions: SessionRow[] = (rows ?? []).map((row) => {
    const expMs = new Date(row.expires_at).getTime()
    const isExpired = Boolean(row.revoked_at) || expMs <= now
    return {
      id: row.jti,
      user_id: idStr(row.user),
      created_at: String(row.created_at),
      expires_at: String(row.expires_at),
      user_name: row.user_name ?? 'Member',
      user_handle: row.user_handle ?? '',
      user_avatar: row.user_avatar ?? '',
      user_role: row.user_role ?? 'Member',
      user_is_admin: Boolean(row.user_is_admin),
      is_current: Boolean(currentJti && row.jti === currentJti),
      is_expired: isExpired
    }
  })

  return {
    sessions,
    counts: {
      active: Number(activeCnt?.[0]?.c ?? 0),
      expired: Number(expiredCnt?.[0]?.c ?? 0),
      all: Number(allCnt?.[0]?.c ?? 0)
    }
  }
}
