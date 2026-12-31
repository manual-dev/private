import { and, getOrm, idStr, or, toRecordId } from '#db'
import { requireAdmin } from '../../../lib/auth.ts'
import { toMs } from '../../../lib/format.ts'
import { logAuditEvent, redirectWithNotice } from '../shared/audit.ts'
import { getCurrentSessionIdHash } from '../shared/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function toIso(value: unknown): string {
  const ms = toMs(value as Parameters<typeof toMs>[0])
  return ms > 0 ? new Date(ms).toISOString() : ''
}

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

  const db = await getOrm()
  const sessionRec = toRecordId('auth_session', sessionId)
  const matches = await db
    .select('auth_session')
    .where((s) =>
      sessionRec ? or(s.jti.eq(sessionId), s.id.eq(sessionRec)) : s.jti.eq(sessionId)
    )
    .return((s) => ({ id: s.id, user: s.user, revoked_at: s.revoked_at }))

  const active = matches.filter((s) => toMs(s.revoked_at) === 0)
  if (active.length === 0) {
    return redirectWithNotice('/admin/sessions', {
      error: 'Session was already ended or not found.'
    })
  }

  const targetIds = active.map((s) => s.id)
  await db
    .update('auth_session')
    .where((s) => s.id.inside(targetIds))
    .merge({ revoked_at: new Date() })

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked',
    category: 'sessions',
    targetType: 'session',
    targetId: sessionId.slice(0, 12),
    targetLabel: sessionId.slice(0, 12),
    summary: `Ended signed-in session for @${idStr(active[0]!.user)}.`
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

  const db = await getOrm()
  const nowMs = Date.now()
  const all = await db
    .select('auth_session')
    .return((s) => ({ id: s.id, expires_at: s.expires_at }))
  const expiredIds = all
    .filter((s) => toMs(s.expires_at) <= nowMs)
    .map((s) => s.id)

  if (expiredIds.length > 0) {
    await db
      .delete('auth_session')
      .where((s) => s.id.inside(expiredIds))
  }

  const removed = expiredIds.length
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

  const db = await getOrm()
  const nowMs = Date.now()
  const others = await db
    .select('auth_session')
    .where((s) => s.jti.ne(currentJti))
    .return((s) => ({ id: s.id, revoked_at: s.revoked_at, expires_at: s.expires_at }))
  const activeIds = others
    .filter((s) => toMs(s.revoked_at) === 0 && toMs(s.expires_at) > nowMs)
    .map((s) => s.id)

  if (activeIds.length > 0) {
    await db
      .update('auth_session')
      .where((s) => s.id.inside(activeIds))
      .merge({ revoked_at: new Date() })
  }

  const removed = activeIds.length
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
  const db = await getOrm()
  const rawSessions = await db
    .select('auth_session')
    .orderBy((s) => s.created_at, 'DESC')
    .limit(200)
    .return((s) => ({
      jti: s.jti,
      user: s.user,
      created_at: s.created_at,
      expires_at: s.expires_at,
      revoked_at: s.revoked_at
    }))

  const userRecs = new Map<string, (typeof rawSessions)[number]['user']>()
  for (const s of rawSessions) {
    userRecs.set(idStr(s.user), s.user)
  }
  const users =
    userRecs.size > 0
      ? await db
          .select('user')
          .where((u) => u.id.inside([...userRecs.values()]))
          .return((u) => ({
            id: u.id,
            name: u.name,
            handle: u.handle,
            avatar: u.avatar,
            role: u.role,
            is_admin: u.is_admin
          }))
      : []
  const userById = new Map(users.map((u) => [idStr(u.id), u]))

  const nowMs = Date.now()
  const counts = { active: 0, expired: 0, all: 0 }
  const allRows: SessionRow[] = rawSessions.map((s) => {
    const uid = idStr(s.user)
    const u = userById.get(uid)
    const isExpired = toMs(s.revoked_at) > 0 || toMs(s.expires_at) <= nowMs
    counts.all += 1
    if (isExpired) counts.expired += 1
    else counts.active += 1
    return {
      id: s.jti,
      user_id: uid,
      created_at: toIso(s.created_at),
      expires_at: toIso(s.expires_at),
      user_name: u?.name ?? 'Member',
      user_handle: u?.handle ?? '',
      user_avatar: u?.avatar ?? '',
      user_role: u?.role ?? 'Member',
      user_is_admin: Boolean(u?.is_admin),
      is_current: Boolean(currentJti) && s.jti === currentJti,
      is_expired: isExpired
    }
  })

  const sessions =
    filter === 'active'
      ? allRows.filter((s) => !s.is_expired)
      : filter === 'expired'
        ? allRows.filter((s) => s.is_expired)
        : allRows

  return {
    sessions: sessions.slice(0, 100),
    counts
  }
}
