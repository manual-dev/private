import { AlreadyExistsError, getSession, surql } from '#database'
import { RecordId, and, getOrm, idStr, type_ } from '#db'
import {
  adminCreateMemberAccount,
  adminResetMemberPassword,
  requireAdmin
} from '../../../lib/auth.ts'
import { toMs } from '../../../lib/format.ts'
import {
  getSettingOptionsFromDb,
  getWorkspaceConfig
} from '../../../lib/workspace.ts'
import { logAuditEvent, redirectWithNotice } from '../shared/audit.ts'
import {
  countActiveAdmins,
  getCurrentSessionIdHash
} from '../shared/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type { DateLike } from '../../../lib/format.ts'
import type { AuditEntry } from '../shared/audit.ts'

function toIso(value: DateLike): string {
  const ms = toMs(value)
  return ms > 0 ? new Date(ms).toISOString() : ''
}

function toIsoOrNull(value: DateLike): string | null {
  const ms = toMs(value)
  return ms > 0 ? new Date(ms).toISOString() : null
}

async function findMember(userId: string) {
  const db = await getOrm()
  const userRid = new RecordId('user', userId)
  const [target] = await db
    .select('user')
    .where((u) => u.id.eq(userRid as never))
    .limit(1)
    .return((u) => ({
      id: u.id,
      name: u.name,
      handle: u.handle,
      role: u.role,
      is_admin: u.is_admin,
      status: u.status,
      token_version: u.token_version
    }))
  return target ? { ...target, id: idStr(target.id), rid: userRid } : null
}

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function memberRedirect(
  userId: string,
  notice: { saved?: string; error?: string }
): Response {
  return redirectWithNotice(
    '/admin/users',
    notice,
    userId ? { member: userId } : undefined
  )
}

export async function createMemberAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const [{ config }, allowedRoles] = await Promise.all([
    getWorkspaceConfig(),
    getSettingOptionsFromDb('default_role')
  ])

  const name = str(data.name)
  const email = str(data.email).toLowerCase()
  const rawHandle = str(data.handle).replace(/^@+/, '').toLowerCase()
  const handle = rawHandle ? `@${rawHandle}` : ''
  const roleInput = str(data.role) || config.default_role
  const role =
    allowedRoles.length === 0 || allowedRoles.includes(roleInput)
      ? roleInput
      : config.default_role
  const password =
    typeof data.password === 'string' ? data.password : ''
  const grantAdmin =
    data.is_admin === 'true' || data.is_admin === 'on'
  const avatar = `https://api.dicebear.com/11.x/notionists/svg?seed=${encodeURIComponent(name || rawHandle)}&backgroundColor=d8c3ab`

  try {
    await adminCreateMemberAccount({
      id: rawHandle,
      email,
      password,
      name,
      handle,
      role,
      tz: config.default_timezone,
      avatar,
      isAdmin: grantAdmin
    })
  } catch (cause) {
    if (cause instanceof AlreadyExistsError) {
      return redirectWithNotice('/admin/users', {
        error: 'An account with that email or handle already exists.'
      })
    }
    return redirectWithNotice('/admin/users', {
      error:
        cause instanceof Error
          ? cause.message
          : 'Could not create member account.'
    })
  }

  await logAuditEvent({
    actor: admin,
    action: 'member.created',
    category: 'members',
    targetType: 'user',
    targetId: rawHandle,
    targetLabel: handle,
    summary: `Added ${name} (${handle}) as ${role}${grantAdmin ? ' with admin access' : ''}.`,
    metadata: { role, isAdmin: grantAdmin }
  })

  return memberRedirect(rawHandle, {
    saved: `Created ${name} (${handle}).`
  })
}

export async function updateMemberAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const userId = idStr(str(data.user_id))
  if (!userId) {
    return redirectWithNotice('/admin/users', {
      error: 'Missing member ID.'
    })
  }

  const [target, allowedRoles] = await Promise.all([
    findMember(userId),
    getSettingOptionsFromDb('default_role')
  ])
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const name = (str(data.name) || target.name).slice(0, 80)
  const roleInput = str(data.role) || target.role
  const role =
    allowedRoles.length === 0 || allowedRoles.includes(roleInput)
      ? roleInput
      : target.role
  const verified = data.verified === 'true' || data.verified === 'on'
  const location = str(data.location).slice(0, 80)

  const db = await getOrm()
  await db
    .update('user')
    .set({ name, role, verified, location })
    .where((u) => u.id.eq(target.rid as never))

  await logAuditEvent({
    actor: admin,
    action: 'member.updated',
    category: 'members',
    targetType: 'user',
    targetId: target.id,
    targetLabel: target.handle,
    summary: `Updated profile details for ${name} (${target.handle}).`,
    metadata: { role, verified, location }
  })

  return memberRedirect(userId, {
    saved: `Saved changes for ${name}.`
  })
}

export async function toggleMemberAdminAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const userId = idStr(str(data.user_id))
  const target = await findMember(userId)
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const nextAdmin = !target.is_admin
  if (!nextAdmin) {
    if (target.id === admin.id) {
      return memberRedirect(userId, {
        error: 'You cannot remove your own admin access.'
      })
    }
    const activeAdmins = await countActiveAdmins()
    if (activeAdmins <= 1 && target.status === 'active') {
      return memberRedirect(userId, {
        error: 'At least one active administrator is required.'
      })
    }
  }

  const db = await getOrm()
  await db
    .update('user')
    .set({ is_admin: nextAdmin })
    .where((u) => u.id.eq(target.rid as never))

  await logAuditEvent({
    actor: admin,
    action: nextAdmin
      ? 'member.admin_granted'
      : 'member.admin_revoked',
    category: 'security',
    targetType: 'user',
    targetId: target.id,
    targetLabel: target.handle,
    summary: nextAdmin
      ? `Granted administrator access to ${target.name} (${target.handle}).`
      : `Removed administrator access from ${target.name} (${target.handle}).`
  })

  return memberRedirect(userId, {
    saved: nextAdmin
      ? `${target.name} now has admin access.`
      : `Removed admin access from ${target.name}.`
  })
}

export async function toggleMemberStatusAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const userId = idStr(str(data.user_id))
  const target = await findMember(userId)
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const db = await getOrm()
  const nextStatus =
    target.status === 'suspended' ? 'active' : 'suspended'
  if (nextStatus === 'suspended') {
    if (target.id === admin.id) {
      return memberRedirect(userId, {
        error: 'You cannot suspend your own account.'
      })
    }
    if (target.is_admin && (await countActiveAdmins()) <= 1) {
      return memberRedirect(userId, {
        error: 'Cannot suspend the last active administrator.'
      })
    }
    const now = new Date()
    await db.batch(
      db
        .update('user')
        .set({
          status: 'suspended',
          online: false,
          token_version: (target.token_version ?? 1) + 1
        })
        .where((u) => u.id.eq(target.rid as never)),
      db
        .update('auth_session')
        .set({ revoked_at: now })
        .where((s) =>
          and(s.user.eq(target.rid as never), type_.isNone(s.revoked_at))
        )
    )
  } else {
    await db
      .update('user')
      .set({ status: 'active' })
      .where((u) => u.id.eq(target.rid as never))
  }

  await logAuditEvent({
    actor: admin,
    action:
      nextStatus === 'suspended'
        ? 'member.suspended'
        : 'member.reactivated',
    category: 'security',
    targetType: 'user',
    targetId: target.id,
    targetLabel: target.handle,
    summary:
      nextStatus === 'suspended'
        ? `Suspended ${target.name} (${target.handle}) and signed out active sessions.`
        : `Reactivated ${target.name} (${target.handle}).`
  })

  return memberRedirect(userId, {
    saved:
      nextStatus === 'suspended'
        ? `${target.name} was suspended and signed out.`
        : `${target.name} is active again.`
  })
}

export async function signOutMemberSessionsAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const userId = idStr(str(data.user_id))
  const target = await findMember(userId)
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const db = await getOrm()
  await db.batch(
    db
      .update('user')
      .set({ token_version: (target.token_version ?? 1) + 1 })
      .where((u) => u.id.eq(target.rid as never)),
    db
      .update('auth_session')
      .set({ revoked_at: new Date() })
      .where((s) =>
        and(s.user.eq(target.rid as never), type_.isNone(s.revoked_at))
      )
  )

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked_user',
    category: 'sessions',
    targetType: 'user',
    targetId: target.id,
    targetLabel: target.handle,
    summary: `Signed out all sessions for ${target.name} (${target.handle}).`
  })

  return memberRedirect(userId, {
    saved: `Signed out all sessions for ${target.name}.`
  })
}

export async function revokeSingleMemberSessionAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const userId = idStr(str(data.user_id))
  const sessionId = str(data.session_id)
  if (!sessionId) {
    return memberRedirect(userId, { error: 'Missing session.' })
  }

  const currentJti = getCurrentSessionIdHash()
  if (currentJti && sessionId === currentJti) {
    return memberRedirect(userId, {
      error:
        'Use Sign out in your account menu to end your current session.'
    })
  }

  const db = await getOrm()
  const userRid = new RecordId('user', userId)
  const updated = await db
    .update('auth_session')
    .set({ revoked_at: new Date() })
    .where((s) =>
      and(
        s.jti.eq(sessionId),
        s.user.eq(userRid as never),
        type_.isNone(s.revoked_at)
      )
    )
    .return((s) => ({ id: s.id }))

  if (updated.length === 0) {
    return memberRedirect(userId, {
      error: 'Session was already ended or not found.'
    })
  }

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked',
    category: 'sessions',
    targetType: 'user',
    targetId: userId,
    targetLabel: userId,
    summary: `Ended a signed-in session for @${userId}.`
  })

  return memberRedirect(userId, { saved: 'Session ended.' })
}

export async function resetMemberPasswordAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const userId = idStr(str(data.user_id))
  const newPassword =
    typeof data.new_password === 'string' ? data.new_password : ''
  const target = await findMember(userId)
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  try {
    await adminResetMemberPassword(target.id, newPassword, {
      bumpTokenVersion: target.id !== admin.id
    })
  } catch (cause) {
    return memberRedirect(userId, {
      error:
        cause instanceof Error
          ? cause.message
          : 'Could not update password.'
    })
  }

  await logAuditEvent({
    actor: admin,
    action: 'member.password_reset',
    category: 'security',
    targetType: 'user',
    targetId: target.id,
    targetLabel: target.handle,
    summary: `Reset password for ${target.name} (${target.handle}).`
  })

  return memberRedirect(userId, {
    saved: `Password updated for ${target.name}.`
  })
}

export async function deleteMemberAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/users', {
      error: 'Administrator access required.'
    })
  }

  const userId = idStr(str(data.user_id))
  const confirmation = str(data.confirm_handle).toLowerCase()

  const target = await findMember(userId)
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  if (target.id === admin.id) {
    return memberRedirect(userId, {
      error: 'You cannot delete your own account.'
    })
  }
  if (
    target.is_admin &&
    target.status === 'active' &&
    (await countActiveAdmins()) <= 1
  ) {
    return memberRedirect(userId, {
      error: 'Cannot delete the last active administrator.'
    })
  }
  const expected = target.handle.toLowerCase()
  if (confirmation !== expected && `@${confirmation}` !== expected) {
    return memberRedirect(userId, {
      error: `Type ${target.handle} to confirm deletion.`
    })
  }

  const db = await getOrm()
  try {
    await db.delete('user').where((u) => u.id.eq(target.rid as never))
  } catch {
    return memberRedirect(userId, {
      error:
        'Could not delete this account while linked records still reference it.'
    })
  }

  await logAuditEvent({
    actor: admin,
    action: 'member.deleted',
    category: 'members',
    targetType: 'user',
    targetId: target.id,
    targetLabel: target.handle,
    summary: `Deleted account ${target.name} (${target.handle}).`
  })

  return redirectWithNotice('/admin/users', {
    saved: `Deleted ${target.name} (${target.handle}).`
  })
}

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
  verified: boolean
  is_admin: boolean
  status: string
  created_at: string
  last_seen_at: string | null
  active_sessions: number
}

export async function listMembers(filters: {
  q?: string
  status?: string
  sort?: string
}) {
  const q = (filters.q ?? '').trim()
  const status = filters.status ?? 'all'
  const sort = filters.sort ?? 'name'

  const ormDb = await getOrm()
  const [allUsers, sessions] = await ormDb.batch(
    ormDb.select('user').return((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      handle: u.handle,
      role: u.role,
      avatar: u.avatar,
      location: u.location,
      tz: u.tz,
      joined: u.joined,
      verified: u.verified,
      is_admin: u.is_admin,
      status: u.status,
      created_at: u.created_at,
      last_seen_at: u.last_seen_at
    })),
    ormDb
      .select('auth_session')
      .where((s) => type_.isNone(s.revoked_at))
      .return((s) => ({ user: s.user, expires_at: s.expires_at }))
  )

  const now = Date.now()
  const sessionCounts = new Map<string, number>()
  for (const s of sessions) {
    if (toMs(s.expires_at) <= now) continue
    const uid = idStr(s.user)
    if (uid) sessionCounts.set(uid, (sessionCounts.get(uid) ?? 0) + 1)
  }

  const counts = { all: 0, active: 0, admins: 0, suspended: 0 }
  for (const u of allUsers) {
    counts.all += 1
    if (u.status === 'active') counts.active += 1
    if (u.is_admin) counts.admins += 1
    if (u.status === 'suspended') counts.suspended += 1
  }

  // BM25 full-text search isolated strictly inside the `q` branch (no raw()).
  let matchedIds: Set<string> | null = null
  if (q) {
    const db = await getSession()
    const [hits] = await db
      .query<[Array<{ id: string }>]>(surql`
        SELECT record::id(id) AS id FROM user
        WHERE name @1@ ${q}
          OR handle @2@ ${q}
          OR string::contains(string::lowercase(email), string::lowercase(${q}))
      `)
      .collect()
    matchedIds = new Set((hits ?? []).map((h) => idStr(h.id)))
  }

  const members: MemberRow[] = allUsers
    .map((u) => {
      const uid = idStr(u.id)
      return {
        id: uid,
        email: u.email ?? '',
        name: u.name,
        handle: u.handle,
        role: u.role,
        avatar: u.avatar,
        location: u.location,
        tz: u.tz,
        joined: u.joined,
        verified: Boolean(u.verified),
        is_admin: Boolean(u.is_admin),
        status: u.status,
        created_at: toIso(u.created_at),
        last_seen_at: toIsoOrNull(u.last_seen_at),
        active_sessions: sessionCounts.get(uid) ?? 0
      }
    })
    .filter((m) => {
      if (matchedIds && !matchedIds.has(m.id)) return false
      if (status === 'active') return m.status === 'active'
      if (status === 'admins') return m.is_admin
      if (status === 'suspended') return m.status === 'suspended'
      return true
    })

  switch (sort) {
    case 'newest':
      members.sort((a, b) => toMs(b.created_at) - toMs(a.created_at))
      break
    case 'seen':
      members.sort((a, b) => toMs(b.last_seen_at) - toMs(a.last_seen_at))
      break
    default:
      members.sort((a, b) => a.name.localeCompare(b.name))
      break
  }

  return { members, counts }
}

export async function getMemberDetail(userId: string) {
  const cleanId = idStr(userId)
  const userRid = new RecordId('user', cleanId)
  const db = await getOrm()
  const [userRows, sessionRows, historyRows] = await db.batch(
    db
      .select('user')
      .where((u) => u.id.eq(userRid as never))
      .limit(1)
      .return((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        handle: u.handle,
        role: u.role,
        avatar: u.avatar,
        location: u.location,
        tz: u.tz,
        joined: u.joined,
        verified: u.verified,
        is_admin: u.is_admin,
        status: u.status,
        created_at: u.created_at,
        last_seen_at: u.last_seen_at
      })),
    db
      .select('auth_session')
      .where((s) =>
        and(s.user.eq(userRid as never), type_.isNone(s.revoked_at))
      )
      .orderBy((s) => s.created_at, 'DESC')
      .return((s) => ({
        jti: s.jti,
        created_at: s.created_at,
        expires_at: s.expires_at
      })),
    db
      .select('admin_audit_log')
      .where((a) =>
        and(a.target_type.eq('user'), a.target_id.eq(cleanId))
      )
      .orderBy((a) => a.created_at, 'DESC')
      .limit(10)
      .return((a) => ({
        id: a.id,
        actor: a.actor,
        actor_name: a.actor_name,
        actor_handle: a.actor_handle,
        action: a.action,
        category: a.category,
        target_type: a.target_type,
        target_id: a.target_id,
        target_label: a.target_label,
        summary: a.summary,
        metadata: a.metadata,
        created_at: a.created_at
      }))
  )

  const u = userRows[0]
  if (!u) return null

  const now = Date.now()
  const sessions = sessionRows
    .filter((s) => toMs(s.expires_at) > now)
    .map((s) => ({
      id: s.jti,
      created_at: toIso(s.created_at),
      expires_at: toIso(s.expires_at)
    }))

  const history: AuditEntry[] = historyRows.map((a) => ({
    id: idStr(a.id),
    actor: a.actor ? idStr(a.actor) : null,
    actor_name: a.actor_name,
    actor_handle: a.actor_handle,
    action: a.action,
    category: a.category,
    target_type: a.target_type,
    target_id: a.target_id,
    target_label: a.target_label,
    summary: a.summary,
    metadata: a.metadata ?? {},
    created_at: toIso(a.created_at)
  }))

  return {
    member: {
      id: idStr(u.id),
      email: u.email ?? '',
      name: u.name,
      handle: u.handle,
      role: u.role,
      avatar: u.avatar,
      location: u.location,
      tz: u.tz,
      joined: u.joined,
      verified: Boolean(u.verified),
      is_admin: Boolean(u.is_admin),
      status: u.status,
      created_at: toIso(u.created_at),
      last_seen_at: toIsoOrNull(u.last_seen_at),
      active_sessions: sessions.length
    },
    sessions,
    history
  }
}
