import { getContext } from '#context'
import { sql } from '#database'
import { SESSION_COOKIE_NAME } from '../../lib/auth.ts'
import { loadAdminSettings } from './settings.ts'
import { classifyMimeGroup } from './types.ts'

import type { AuthUser } from '../../lib/auth.ts'
import type {
  AdminAuditRow,
  AdminInviteRow,
  AdminSessionRow,
  AdminUploadRow,
  AdminUserRow,
  AuditCategory
} from './types.ts'

export function getCurrentSessionIdHash(): string | null {
  try {
    const cookieHeader = getContext().request.headers.get('cookie')
    if (!cookieHeader) {
      return null
    }
    const token = new Bun.CookieMap(cookieHeader).get(SESSION_COOKIE_NAME)
    if (!token) {
      return null
    }
    const hasher = new Bun.CryptoHasher('sha256')
    hasher.update(token)
    return hasher.digest('hex')
  } catch {
    return null
  }
}

export async function logAuditEvent(input: {
  actor: AuthUser
  action: string
  category: AuditCategory
  targetType: string
  targetId: string
  targetLabel: string
  summary: string
  metadata?: Record<string, unknown>
}): Promise<void> {
  const id = `aud-${crypto.randomUUID()}`
  const now = Math.floor(Date.now() / 1000)
  const metadata = JSON.stringify(input.metadata ?? {})
  await sql`
    INSERT INTO admin_audit_logs (
      id, actor_id, actor_name, actor_handle, action, category,
      target_type, target_id, target_label, summary, metadata, created_at
    ) VALUES (
      ${id}, ${input.actor.id}, ${input.actor.name}, ${input.actor.handle},
      ${input.action}, ${input.category}, ${input.targetType}, ${input.targetId},
      ${input.targetLabel}, ${input.summary}, ${metadata}, ${now}
    )
  `
}

export async function countActiveAdmins(): Promise<number> {
  const [rows] = await sql<{ c: number }>`
    SELECT COUNT(*) AS c FROM users WHERE is_admin = 1 AND status = 'active'
  `
  return Number(rows?.[0]?.c ?? 0)
}

export async function getAdminOverviewData() {
  const now = Math.floor(Date.now() / 1000)
  const [
    [userStatsRows],
    [sessionStatsRows],
    [inviteStatsRows],
    [uploadStatsRows],
    [auditCountRows],
    [adminsRows],
    [recentAuditRows],
    [recentMembersRows],
    settingsResult
  ] = await Promise.all([
    sql<{
      total: number
      active: number
      suspended: number
      admins: number
      online: number
    }>`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) AS suspended,
        SUM(CASE WHEN is_admin = 1 AND status = 'active' THEN 1 ELSE 0 END) AS admins,
        SUM(CASE WHEN online = 1 AND status = 'active' THEN 1 ELSE 0 END) AS online
      FROM users
    `,
    sql<{ active: number; expired: number }>`
      SELECT
        SUM(CASE WHEN expires_at > ${now} THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN expires_at <= ${now} THEN 1 ELSE 0 END) AS expired
      FROM sessions
    `,
    sql<{ active: number; uses: number }>`
      SELECT
        SUM(CASE WHEN revoked_at IS NULL AND uses < max_uses AND (expires_at IS NULL OR expires_at > ${now}) THEN 1 ELSE 0 END) AS active,
        COALESCE(SUM(uses), 0) AS uses
      FROM admin_invites
    `,
    sql<{ count: number; total_bytes: number }>`
      SELECT COUNT(*) AS count, COALESCE(SUM(size), 0) AS total_bytes FROM uploads
    `,
    sql<{ c: number }>`
      SELECT COUNT(*) AS c FROM admin_audit_logs
    `,
    sql<AdminUserRow>`
      SELECT
        u.id, u.email, u.name, u.handle, u.role, u.avatar, u.banner, u.bio,
        u.location, u.city, u.tz, u.joined, u.website, u.online, u.presence,
        u.verified, u.is_admin, u.status, u.created_at, u.last_seen_at,
        (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ${now}) AS active_sessions
      FROM users u
      WHERE u.is_admin = 1
      ORDER BY u.status ASC, u.name ASC
    `,
    sql<AdminAuditRow>`
      SELECT
        id, actor_id, actor_name, actor_handle, action, category,
        target_type, target_id, target_label, summary, metadata, created_at
      FROM admin_audit_logs
      ORDER BY created_at DESC
      LIMIT 8
    `,
    sql<AdminUserRow>`
      SELECT
        u.id, u.email, u.name, u.handle, u.role, u.avatar, u.banner, u.bio,
        u.location, u.city, u.tz, u.joined, u.website, u.online, u.presence,
        u.verified, u.is_admin, u.status, u.created_at, u.last_seen_at,
        (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ${now}) AS active_sessions
      FROM users u
      ORDER BY u.created_at DESC, u.name ASC
      LIMIT 5
    `,
    loadAdminSettings()
  ])

  const uStats = userStatsRows?.[0]
  const sStats = sessionStatsRows?.[0]
  const iStats = inviteStatsRows?.[0]
  const upStats = uploadStatsRows?.[0]

  return {
    metrics: {
      totalUsers: Number(uStats?.total ?? 0),
      activeUsers: Number(uStats?.active ?? 0),
      suspendedUsers: Number(uStats?.suspended ?? 0),
      activeAdmins: Number(uStats?.admins ?? 0),
      onlineUsers: Number(uStats?.online ?? 0),
      activeSessions: Number(sStats?.active ?? 0),
      expiredSessions: Number(sStats?.expired ?? 0),
      openInvites: Number(iStats?.active ?? 0),
      inviteUses: Number(iStats?.uses ?? 0),
      uploadCount: Number(upStats?.count ?? 0),
      uploadBytes: Number(upStats?.total_bytes ?? 0),
      auditEvents: Number(auditCountRows?.[0]?.c ?? 0)
    },
    admins: adminsRows ?? [],
    recentAudit: recentAuditRows ?? [],
    recentMembers: recentMembersRows ?? [],
    settings: settingsResult.settings,
    settingsUpdatedAt: settingsResult.lastUpdatedAt
  }
}

export async function getAdminUsersData(filters: {
  q?: string
  status?: string
  sort?: string
}) {
  const now = Math.floor(Date.now() / 1000)
  const q = (filters.q ?? '').trim().toLowerCase()
  const status = filters.status ?? 'all'
  const sort = filters.sort ?? 'name'

  const [rows] = await sql<AdminUserRow>`
    SELECT
      u.id, u.email, u.name, u.handle, u.role, u.avatar, u.banner, u.bio,
      u.location, u.city, u.tz, u.joined, u.website, u.online, u.presence,
      u.verified, u.is_admin, u.status, u.created_at, u.last_seen_at,
      (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ${now}) AS active_sessions
    FROM users u
    ORDER BY
      CASE WHEN ${sort} = 'newest' THEN -u.created_at ELSE 0 END ASC,
      CASE WHEN ${sort} = 'seen' THEN -COALESCE(u.last_seen_at, 0) ELSE 0 END ASC,
      CASE WHEN ${sort} = 'sessions' THEN -(SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ${now}) ELSE 0 END ASC,
      u.name ASC
  `

  const all = rows ?? []
  const counts = {
    all: all.length,
    active: all.filter((u) => u.status === 'active').length,
    admins: all.filter((u) => u.is_admin === 1).length,
    suspended: all.filter((u) => u.status === 'suspended').length
  }

  const filtered = all.filter((user) => {
    if (status === 'active' && user.status !== 'active') return false
    if (status === 'admins' && user.is_admin !== 1) return false
    if (status === 'suspended' && user.status !== 'suspended') return false
    if (q) {
      const hay = `${user.name} ${user.handle} ${user.email} ${user.role} ${user.location}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return { users: filtered, counts }
}

export async function getAdminUserDetail(userId: string) {
  const now = Math.floor(Date.now() / 1000)
  const [[userRows], [sessionRows], [auditRows]] = await Promise.all([
    sql<AdminUserRow>`
      SELECT
        u.id, u.email, u.name, u.handle, u.role, u.avatar, u.banner, u.bio,
        u.location, u.city, u.tz, u.joined, u.website, u.online, u.presence,
        u.verified, u.is_admin, u.status, u.created_at, u.last_seen_at,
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
    sql<AdminAuditRow>`
      SELECT
        id, actor_id, actor_name, actor_handle, action, category,
        target_type, target_id, target_label, summary, metadata, created_at
      FROM admin_audit_logs
      WHERE target_type = 'user' AND target_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 8
    `
  ])

  const user = userRows?.[0] ?? null
  if (!user) {
    return null
  }
  return {
    user,
    sessions: sessionRows ?? [],
    recentAudit: auditRows ?? []
  }
}

export async function getAdminInvitesData(filter: string = 'all') {
  const now = Math.floor(Date.now() / 1000)
  const [rows] = await sql<AdminInviteRow>`
    SELECT
      i.id, i.code, i.email, i.role, i.max_uses, i.uses, i.note,
      i.created_by, u.name AS created_by_name, i.created_at, i.expires_at, i.revoked_at
    FROM admin_invites i
    LEFT JOIN users u ON u.id = i.created_by
    ORDER BY i.created_at DESC
  `

  const all = rows ?? []
  const classify = (inv: AdminInviteRow): 'active' | 'exhausted' | 'revoked' | 'expired' => {
    if (inv.revoked_at !== null) return 'revoked'
    if (inv.expires_at !== null && inv.expires_at <= now) return 'expired'
    if (inv.uses >= inv.max_uses) return 'exhausted'
    return 'active'
  }

  const counts = {
    all: all.length,
    active: 0,
    exhausted: 0,
    revoked: 0,
    expired: 0
  }
  for (const inv of all) {
    counts[classify(inv)] += 1
  }

  const invites = filter === 'all' ? all : all.filter((inv) => classify(inv) === filter)
  const settings = await loadAdminSettings()
  return {
    invites,
    counts,
    now,
    requireInviteCode: settings.settings.require_invite_code === 'true',
    allowRegistration: settings.settings.allow_registration !== 'false'
  }
}

export async function getAdminSessionsData(filter: string = 'active') {
  const now = Math.floor(Date.now() / 1000)
  const currentHash = getCurrentSessionIdHash()

  const [rows] = await sql<{
    id: string
    user_id: string
    created_at: number
    expires_at: number
    user_name: string
    user_handle: string
    user_email: string
    user_avatar: string
    user_role: string
    user_is_admin: number
    user_status: string
  }>`
    SELECT
      s.id, s.user_id, s.created_at, s.expires_at,
      u.name AS user_name, u.handle AS user_handle, u.email AS user_email,
      u.avatar AS user_avatar, u.role AS user_role, u.is_admin AS user_is_admin,
      u.status AS user_status
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    ORDER BY s.created_at DESC
  `

  const all: AdminSessionRow[] = (rows ?? []).map((r) => ({
    ...r,
    is_current: currentHash !== null && r.id === currentHash,
    is_expired: r.expires_at <= now
  }))

  const counts = {
    all: all.length,
    active: all.filter((s) => !s.is_expired).length,
    expired: all.filter((s) => s.is_expired).length,
    admins: all.filter((s) => !s.is_expired && s.user_is_admin === 1).length
  }

  const sessions = all.filter((s) => {
    if (filter === 'active') return !s.is_expired
    if (filter === 'expired') return s.is_expired
    if (filter === 'admins') return !s.is_expired && s.user_is_admin === 1
    return true
  })

  return { sessions, counts }
}

export async function getAdminStorageData(filters: { q?: string; group?: string }) {
  const q = (filters.q ?? '').trim().toLowerCase()
  const group = filters.group ?? 'all'

  const [[rows], settingsResult] = await Promise.all([
    sql<AdminUploadRow>`
      SELECT id, key, filename, mime_type, size, width, height, created_at
      FROM uploads
      ORDER BY id DESC
    `,
    loadAdminSettings()
  ])

  const all = rows ?? []
  const totalBytes = all.reduce((sum, r) => sum + Number(r.size || 0), 0)
  const quotaGb = Math.max(1, Number(settingsResult.settings.storage_quota_gb || 20) || 20)
  const quotaBytes = quotaGb * 1024 * 1024 * 1024

  const breakdown = {
    images: { count: 0, bytes: 0 },
    documents: { count: 0, bytes: 0 },
    audio: { count: 0, bytes: 0 },
    other: { count: 0, bytes: 0 }
  }
  for (const row of all) {
    const g = classifyMimeGroup(row.mime_type)
    breakdown[g].count += 1
    breakdown[g].bytes += Number(row.size || 0)
  }

  const uploads = all.filter((row) => {
    if (group !== 'all' && classifyMimeGroup(row.mime_type) !== group) return false
    if (q) {
      const hay = `${row.filename} ${row.mime_type} ${row.key}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return {
    uploads,
    totalCount: all.length,
    totalBytes,
    quotaGb,
    quotaBytes,
    quotaPercent: Math.min(100, (totalBytes / quotaBytes) * 100),
    breakdown,
    maxUploadMb: settingsResult.settings.max_upload_mb,
    autoOptimize: settingsResult.settings.auto_optimize_images === 'true'
  }
}

export async function getAdminAuditData(filters: { q?: string; category?: string }) {
  const q = (filters.q ?? '').trim().toLowerCase()
  const category = filters.category ?? 'all'

  const [rows] = await sql<AdminAuditRow>`
    SELECT
      id, actor_id, actor_name, actor_handle, action, category,
      target_type, target_id, target_label, summary, metadata, created_at
    FROM admin_audit_logs
    ORDER BY created_at DESC
    LIMIT 250
  `

  const all = rows ?? []
  const categoryCounts: Record<string, number> = { all: all.length }
  for (const row of all) {
    categoryCounts[row.category] = (categoryCounts[row.category] ?? 0) + 1
  }

  const entries = all.filter((row) => {
    if (category !== 'all' && row.category !== category) return false
    if (q) {
      const hay = `${row.actor_name} ${row.actor_handle} ${row.action} ${row.target_label} ${row.summary}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return { entries, categoryCounts, total: all.length }
}

export async function getAdminSystemData() {
  const now = Math.floor(Date.now() / 1000)
  const [
    [pragmaRows],
    [schemaRows],
    [usersCount],
    [sessionsCount],
    [expiredSessionsCount],
    [uploadsCount],
    [settingsCount],
    [invitesCount],
    [auditCount],
    settingsResult
  ] = await Promise.all([
    sql<{ user_version: number }>`PRAGMA user_version`,
    sql<{ name: string }>`
      SELECT name FROM sqlite_master
      WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name ASC
    `,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM users`,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM sessions`,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM sessions WHERE expires_at <= ${now}`,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM uploads`,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM admin_settings`,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM admin_invites`,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM admin_audit_logs`,
    loadAdminSettings()
  ])

  const mem = process.memoryUsage()
  return {
    runtime: {
      bunVersion: typeof Bun !== 'undefined' ? Bun.version : 'unknown',
      platform: process.platform,
      arch: process.arch,
      nodeCompat: process.version,
      uptimeSeconds: process.uptime(),
      rssBytes: mem.rss,
      heapUsedBytes: mem.heapUsed,
      heapTotalBytes: mem.heapTotal,
      schemaVersion: Number(pragmaRows?.[0]?.user_version ?? 0),
      tableCount: (schemaRows ?? []).length
    },
    tables: (schemaRows ?? []).map((t) => t.name),
    coreCounts: [
      { table: 'users', rows: Number(usersCount?.[0]?.c ?? 0), description: 'Local member accounts & roles' },
      { table: 'sessions', rows: Number(sessionsCount?.[0]?.c ?? 0), description: `${Number(expiredSessionsCount?.[0]?.c ?? 0)} expired` },
      { table: 'uploads', rows: Number(uploadsCount?.[0]?.c ?? 0), description: 'Stored files & image metadata' },
      { table: 'admin_settings', rows: Number(settingsCount?.[0]?.c ?? 0), description: 'Workspace configuration keys' },
      { table: 'admin_invites', rows: Number(invitesCount?.[0]?.c ?? 0), description: 'Onboarding invite codes' },
      { table: 'admin_audit_logs', rows: Number(auditCount?.[0]?.c ?? 0), description: 'Recorded admin actions' }
    ],
    expiredSessions: Number(expiredSessionsCount?.[0]?.c ?? 0),
    settings: settingsResult.settings
  }
}
