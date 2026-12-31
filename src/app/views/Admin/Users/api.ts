import {
  AlreadyExistsError,
  RecordId,
  getSession,
  idStr,
  raw,
  surql
} from '#database'
import {
  adminCreateMemberAccount,
  adminResetMemberPassword,
  requireAdmin
} from '../../../lib/auth.ts'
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
import type { AuditEntry } from '../shared/audit.ts'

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

  const db = await getSession()
  const userRid = new RecordId('user', userId)
  const [[targetRows], allowedRoles] = await Promise.all([
    db
      .query<
        [Array<{ id: string; name: string; handle: string; role: string }>]
      >(surql`
        SELECT record::id(id) AS id, name, handle, role FROM ${userRid} LIMIT 1
      `)
      .collect(),
    getSettingOptionsFromDb('default_role')
  ])
  const target = targetRows?.[0]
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

  await db
    .query(surql`
      UPDATE ${userRid}
      SET name = ${name}, role = ${role}, verified = ${verified}, location = ${location}
    `)
    .collect()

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
  const db = await getSession()
  const userRid = new RecordId('user', userId)
  const [rows] = await db
    .query<
      [
        Array<{
          id: string
          name: string
          handle: string
          is_admin: boolean
          status: string
        }>
      ]
    >(surql`
      SELECT record::id(id) AS id, name, handle, is_admin, status FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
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

  await db
    .query(surql`UPDATE ${userRid} SET is_admin = ${nextAdmin}`)
    .collect()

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
  const db = await getSession()
  const userRid = new RecordId('user', userId)
  const [rows] = await db
    .query<
      [
        Array<{
          id: string
          name: string
          handle: string
          is_admin: boolean
          status: string
        }>
      ]
    >(surql`
      SELECT record::id(id) AS id, name, handle, is_admin, status FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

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
    await db
      .query(surql`
        UPDATE ${userRid}
        SET status = 'suspended', online = false, token_version += 1;
        UPDATE auth_session SET revoked_at = time::now()
          WHERE user = ${userRid} AND revoked_at = NONE;
      `)
      .collect()
  } else {
    await db
      .query(surql`UPDATE ${userRid} SET status = 'active'`)
      .collect()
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
  const db = await getSession()
  const userRid = new RecordId('user', userId)
  const [rows] = await db
    .query<[Array<{ id: string; name: string; handle: string }>]>(surql`
      SELECT record::id(id) AS id, name, handle FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  await db
    .query(surql`
      UPDATE ${userRid} SET token_version += 1;
      UPDATE auth_session SET revoked_at = time::now()
        WHERE user = ${userRid} AND revoked_at = NONE;
    `)
    .collect()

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

  const db = await getSession()
  const userRid = new RecordId('user', userId)
  const [updated] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      UPDATE auth_session SET revoked_at = time::now()
      WHERE jti = ${sessionId} AND user = ${userRid} AND revoked_at = NONE
      RETURN id
    `)
    .collect()

  if (!updated || updated.length === 0) {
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
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: string; name: string; handle: string }>]>(surql`
      SELECT record::id(id) AS id, name, handle FROM ${new RecordId('user', userId)} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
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

  const db = await getSession()
  const userRid = new RecordId('user', userId)
  const [rows] = await db
    .query<
      [
        Array<{
          id: string
          name: string
          handle: string
          is_admin: boolean
          status: string
        }>
      ]
    >(surql`
      SELECT record::id(id) AS id, name, handle, is_admin, status FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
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

  try {
    await db.query(surql`DELETE ${userRid}`).collect()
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

  const db = await getSession()
  const orderClause =
    sort === 'newest'
      ? 'created_at DESC'
      : sort === 'seen'
        ? 'last_seen_at DESC'
        : 'name ASC'
  const statusCond =
    status === 'active'
      ? "status = 'active'"
      : status === 'admins'
        ? 'is_admin = true'
        : status === 'suspended'
          ? "status = 'suspended'"
          : 'true'

  const [members, countRows] = await db
    .query<
      [
        MemberRow[],
        Array<{ all: number; active: number; admins: number; suspended: number }>
      ]
    >(surql`
      SELECT
        record::id(id) AS id,
        email, name, handle, role, avatar, location, tz,
        joined, verified, is_admin, status, created_at, last_seen_at,
        count(SELECT id FROM auth_session WHERE user = $parent.id AND revoked_at = NONE AND expires_at > time::now()) AS active_sessions
      FROM user
      WHERE ${raw(statusCond)}
        AND (
          ${q} = ''
          OR name @1@ ${q}
          OR handle @2@ ${q}
          OR string::contains(string::lowercase(email), string::lowercase(${q}))
        )
      ORDER BY ${raw(orderClause)};
      SELECT
        count() AS all,
        count(status = 'active') AS active,
        count(is_admin = true) AS admins,
        count(status = 'suspended') AS suspended
      FROM user
      GROUP ALL;
    `)
    .collect()

  return {
    members: members ?? [],
    counts: countRows?.[0] ?? {
      all: 0,
      active: 0,
      admins: 0,
      suspended: 0
    }
  }
}

export async function getMemberDetail(userId: string) {
  const cleanId = idStr(userId)
  const userRid = new RecordId('user', cleanId)
  const db = await getSession()
  const [userRows, sessions, history] = await db
    .query<
      [
        Array<Omit<MemberRow, 'active_sessions'>>,
        Array<{ id: string; created_at: string; expires_at: string }>,
        AuditEntry[]
      ]
    >(surql`
      SELECT
        record::id(id) AS id,
        email, name, handle, role, avatar, location, tz,
        joined, verified, is_admin, status, created_at, last_seen_at
      FROM ${userRid}
      LIMIT 1;
      SELECT jti AS id, <string> created_at AS created_at, <string> expires_at AS expires_at
      FROM auth_session
      WHERE user = ${userRid} AND revoked_at = NONE AND expires_at > time::now()
      ORDER BY created_at DESC;
      SELECT
        record::id(id) AS id,
        IF actor != NONE { record::id(actor) } ELSE { NONE } AS actor,
        actor_name, actor_handle, action, category,
        target_type, target_id, target_label, summary, metadata,
        <string> created_at AS created_at
      FROM admin_audit_log
      WHERE target_type = 'user' AND target_id = ${cleanId}
      ORDER BY created_at DESC
      LIMIT 10;
    `)
    .collect()

  const userRow = userRows?.[0]
  if (!userRow) return null
  return {
    member: {
      ...userRow,
      active_sessions: (sessions ?? []).length
    },
    sessions: sessions ?? [],
    history: history ?? []
  }
}
