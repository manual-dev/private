import { sql } from '#database'
import { getWorkspaceConfig, listSettingRecords } from '../../../lib/workspace.ts'

import type { AuditEntry } from '../shared/audit.ts'
import type { SettingRecord } from '../../../lib/workspace.ts'

export interface OverviewAdmin {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  status: string
  last_seen_at: number | null
}

export async function getOverviewData() {
  const now = Math.floor(Date.now() / 1000)
  const [
    [userRows],
    [sessionRows],
    [inviteRows],
    [adminRows],
    [auditRows],
    [auditTotalRows],
    workspace,
    allSettings
  ] = await Promise.all([
    sql<{ total: number; active: number; admins: number; suspended: number }>`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN is_admin = 1 AND status = 'active' THEN 1 ELSE 0 END) AS admins,
        SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) AS suspended
      FROM users
    `,
    sql<{ active: number; expired: number }>`
      SELECT
        SUM(CASE WHEN expires_at > ${now} THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN expires_at <= ${now} THEN 1 ELSE 0 END) AS expired
      FROM sessions
    `,
    sql<{ open: number; total: number }>`
      SELECT
        SUM(CASE WHEN revoked_at IS NULL AND uses < max_uses AND (expires_at IS NULL OR expires_at > ${now}) THEN 1 ELSE 0 END) AS open,
        COUNT(*) AS total
      FROM admin_invites
    `,
    sql<OverviewAdmin>`
      SELECT id, name, handle, role, avatar, status, last_seen_at
      FROM users
      WHERE is_admin = 1
      ORDER BY status ASC, name ASC
    `,
    sql<AuditEntry>`
      SELECT
        id, actor_id, actor_name, actor_handle, action, category,
        target_type, target_id, target_label, summary, metadata, created_at
      FROM admin_audit_logs
      ORDER BY created_at DESC
      LIMIT 6
    `,
    sql<{ total: number }>`SELECT COUNT(*) AS total FROM admin_audit_logs`,
    getWorkspaceConfig(),
    listSettingRecords()
  ])

  const toggleControls: SettingRecord[] = allSettings.filter(
    (setting) => setting.input_type === 'toggle'
  )

  return {
    stats: {
      totalUsers: Number(userRows?.[0]?.total ?? 0),
      activeUsers: Number(userRows?.[0]?.active ?? 0),
      activeAdmins: Number(userRows?.[0]?.admins ?? 0),
      suspendedUsers: Number(userRows?.[0]?.suspended ?? 0),
      activeSessions: Number(sessionRows?.[0]?.active ?? 0),
      expiredSessions: Number(sessionRows?.[0]?.expired ?? 0),
      openInvites: Number(inviteRows?.[0]?.open ?? 0),
      totalInvites: Number(inviteRows?.[0]?.total ?? 0),
      totalEvents: Number(auditTotalRows?.[0]?.total ?? 0)
    },
    admins: adminRows ?? [],
    recentActivity: auditRows ?? [],
    toggleControls,
    config: workspace.config
  }
}
