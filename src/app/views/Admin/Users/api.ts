import { RecordId, getSession, idStr, surql } from '#database'
import { requireAdmin } from '../../../lib/auth.ts'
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

function toMs(value: string | number | Date | null | undefined): number {
  if (!value) return 0
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value > 1e12 ? value : value * 1000
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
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
  const handle = `@${rawHandle}`
  const roleInput = str(data.role) || config.default_role
  const role =
    allowedRoles.length === 0 || allowedRoles.includes(roleInput)
      ? roleInput
      : config.default_role
  const password =
    typeof data.password === 'string' ? data.password : ''
  const grantAdmin =
    data.is_admin === 'true' || data.is_admin === 'on'

  if (!name) {
    return redirectWithNotice('/admin/users', {
      error: 'Name is required.'
    })
  }
  if (!email || !email.includes('@')) {
    return redirectWithNotice('/admin/users', {
      error: 'Enter a valid email address.'
    })
  }
  if (!/^[a-z0-9_.-]{2,32}$/.test(rawHandle)) {
    return redirectWithNotice('/admin/users', {
      error:
        'Handle must be 2–32 characters (letters, numbers, _, ., or -).'
    })
  }
  if (password.length < config.min_password_length) {
    return redirectWithNotice('/admin/users', {
      error: `Password must be at least ${config.min_password_length} characters.`
    })
  }

  const db = await getSession()
  const userRid = new RecordId('user', rawHandle)
  const [existingRows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM user
      WHERE string::lowercase(email) = ${email}
        OR string::lowercase(handle) = ${handle}
        OR id = ${userRid}
      LIMIT 1
    `)
    .collect()

  if (existingRows && existingRows.length > 0) {
    return redirectWithNotice('/admin/users', {
      error: 'An account with that email or handle already exists.'
    })
  }

  const joined = new Date().toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  })
  const avatar = `https://api.dicebear.com/11.x/notionists/svg?seed=${encodeURIComponent(name)}&backgroundColor=d8c3ab`

  try {
    await db
      .query(surql`
        CREATE ${userRid} CONTENT {
          email: ${email},
          password_hash: crypto::argon2::generate(${password}),
          name: ${name},
          handle: ${handle},
          role: ${role},
          tz: ${config.default_timezone},
          avatar: ${avatar},
          joined: ${joined},
          online: false,
          presence: 'Active',
          illustrated: true,
          verified: true,
          is_admin: ${grantAdmin},
          status: 'active',
          token_version: 1,
          created_at: time::now(),
          last_seen_at: time::now()
        }
      `)
      .collect()
  } catch {
    return redirectWithNotice('/admin/users', {
      error: 'Could not create member account.'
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
        [Array<{ id: RecordId; name: string; handle: string; role: string }>]
      >(surql`
        SELECT id, name, handle, role FROM ${userRid} LIMIT 1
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
    targetId: idStr(target.id),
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
          id: RecordId
          name: string
          handle: string
          is_admin: boolean
          status: string
        }>
      ]
    >(surql`
      SELECT id, name, handle, is_admin, status FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const targetId = idStr(target.id)
  const nextAdmin = !target.is_admin
  if (!nextAdmin) {
    if (targetId === admin.id) {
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
    targetId,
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
          id: RecordId
          name: string
          handle: string
          is_admin: boolean
          status: string
        }>
      ]
    >(surql`
      SELECT id, name, handle, is_admin, status FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const targetId = idStr(target.id)
  const nextStatus =
    target.status === 'suspended' ? 'active' : 'suspended'
  if (nextStatus === 'suspended') {
    if (targetId === admin.id) {
      return memberRedirect(userId, {
        error: 'You cannot suspend your own account.'
      })
    }
    if (target.is_admin && (await countActiveAdmins()) <= 1) {
      return memberRedirect(userId, {
        error: 'Cannot suspend the last active administrator.'
      })
    }
  }

  if (nextStatus === 'suspended') {
    await db
      .query(surql`
        UPDATE ${userRid}
        SET status = ${nextStatus}, online = false, token_version += 1
      `)
      .collect()
  } else {
    await db
      .query(surql`
        UPDATE ${userRid}
        SET status = ${nextStatus}
      `)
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
    targetId,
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
    .query<[Array<{ id: RecordId; name: string; handle: string }>]>(surql`
      SELECT id, name, handle FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  await db
    .query(surql`UPDATE ${userRid} SET token_version += 1`)
    .collect()

  await logAuditEvent({
    actor: admin,
    action: 'session.revoked_user',
    category: 'sessions',
    targetType: 'user',
    targetId: idStr(target.id),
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

  const currentHash = getCurrentSessionIdHash()
  if (currentHash && sessionId === currentHash) {
    return memberRedirect(userId, {
      error:
        'Use Sign out in your account menu to end your current session.'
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
  const { config } = await getWorkspaceConfig()

  if (newPassword.length < config.min_password_length) {
    return memberRedirect(userId, {
      error: `Password must be at least ${config.min_password_length} characters.`
    })
  }

  const db = await getSession()
  const userRid = new RecordId('user', userId)
  const [rows] = await db
    .query<[Array<{ id: RecordId; name: string; handle: string }>]>(surql`
      SELECT id, name, handle FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const isSelf = idStr(target.id) === admin.id
  if (isSelf) {
    await db
      .query(surql`
        UPDATE ${userRid}
        SET password_hash = crypto::argon2::generate(${newPassword})
      `)
      .collect()
  } else {
    await db
      .query(surql`
        UPDATE ${userRid}
        SET password_hash = crypto::argon2::generate(${newPassword}),
            token_version += 1
      `)
      .collect()
  }

  await logAuditEvent({
    actor: admin,
    action: 'member.password_reset',
    category: 'security',
    targetType: 'user',
    targetId: idStr(target.id),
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
          id: RecordId
          name: string
          handle: string
          is_admin: boolean
          status: string
        }>
      ]
    >(surql`
      SELECT id, name, handle, is_admin, status FROM ${userRid} LIMIT 1
    `)
    .collect()
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/users', {
      error: 'Member not found.'
    })
  }

  const targetId = idStr(target.id)
  if (targetId === admin.id) {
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
    targetId,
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
  const q = (filters.q ?? '').trim().toLowerCase()
  const status = filters.status ?? 'all'
  const sort = filters.sort ?? 'name'

  const db = await getSession()
  const [rows] = await db
    .query<[Array<Omit<MemberRow, 'id' | 'active_sessions'> & { id: RecordId }>]>(surql`
      SELECT
        id, email, name, handle, role, avatar, location, tz,
        joined, verified, is_admin, status, created_at, last_seen_at
      FROM user
      ORDER BY name ASC
    `)
    .collect()

  const all: MemberRow[] = (rows ?? []).map((u) => ({
    ...u,
    id: idStr(u.id),
    email: u.email ?? '',
    verified: Boolean(u.verified),
    is_admin: Boolean(u.is_admin),
    created_at: u.created_at ? String(u.created_at) : '',
    last_seen_at: u.last_seen_at ? String(u.last_seen_at) : null,
    active_sessions: 0
  }))

  if (sort === 'newest') {
    all.sort((a, b) => toMs(b.created_at) - toMs(a.created_at))
  } else if (sort === 'seen') {
    all.sort((a, b) => toMs(b.last_seen_at) - toMs(a.last_seen_at))
  }

  const counts = {
    all: all.length,
    active: all.filter((u) => u.status === 'active').length,
    admins: all.filter((u) => u.is_admin).length,
    suspended: all.filter((u) => u.status === 'suspended').length
  }

  const members = all.filter((user) => {
    if (status === 'active' && user.status !== 'active') {
      return false
    }
    if (status === 'admins' && !user.is_admin) {
      return false
    }
    if (status === 'suspended' && user.status !== 'suspended') {
      return false
    }
    if (q) {
      const hay =
        `${user.name} ${user.handle} ${user.email} ${user.role} ${user.location}`.toLowerCase()
      if (!hay.includes(q)) {
        return false
      }
    }
    return true
  })

  return { members, counts }
}

export async function getMemberDetail(userId: string) {
  const cleanId = idStr(userId)
  const db = await getSession()
  const [userRows, auditRows] = await db
    .query<
      [
        Array<Omit<MemberRow, 'id' | 'active_sessions'> & { id: RecordId }>,
        Array<Omit<AuditEntry, 'id' | 'actor'> & { id: RecordId; actor: RecordId | null }>
      ]
    >(surql`
      SELECT
        id, email, name, handle, role, avatar, location, tz,
        joined, verified, is_admin, status, created_at, last_seen_at
      FROM ${new RecordId('user', cleanId)}
      LIMIT 1;
      SELECT
        id, actor, actor_name, actor_handle, action, category,
        target_type, target_id, target_label, summary, metadata, created_at
      FROM admin_audit_log
      WHERE target_type = 'user' AND target_id = ${cleanId}
      ORDER BY created_at DESC
      LIMIT 10;
    `)
    .collect()

  const userRow = userRows?.[0]
  if (!userRow) {
    return null
  }
  const member: MemberRow = {
    ...userRow,
    id: idStr(userRow.id),
    email: userRow.email ?? '',
    verified: Boolean(userRow.verified),
    is_admin: Boolean(userRow.is_admin),
    created_at: userRow.created_at ? String(userRow.created_at) : '',
    last_seen_at: userRow.last_seen_at ? String(userRow.last_seen_at) : null,
    active_sessions: 0
  }
  return {
    member,
    sessions: [] as Array<{
      id: string
      created_at: string
      expires_at: string
    }>,
    history: (auditRows ?? []).map((e) => ({
      ...e,
      id: idStr(e.id),
      actor: e.actor ? idStr(e.actor) : null,
      metadata:
        e.metadata && typeof e.metadata === 'object' ? e.metadata : {},
      created_at: e.created_at ? String(e.created_at) : ''
    }))
  }
}
