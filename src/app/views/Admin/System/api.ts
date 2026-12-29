import { sql } from '#database'
import { requireAdmin } from '../../../lib/auth.ts'
import { logAuditEvent } from '../api.ts'
import { redirectWithNotice } from '../types.ts'

export async function purgeExpiredFromSystemAction(): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/system', { error: 'Administrator access required.' })
  }

  const now = Math.floor(Date.now() / 1000)
  const [countRows] = await sql<{ c: number }>`
    SELECT COUNT(*) AS c FROM sessions WHERE expires_at <= ${now}
  `
  const removed = Number(countRows?.[0]?.c ?? 0)
  await sql`DELETE FROM sessions WHERE expires_at <= ${now}`

  await logAuditEvent({
    actor: admin,
    action: 'system.sessions_purged',
    category: 'system',
    targetType: 'sessions',
    targetId: 'expired',
    targetLabel: 'Expired sessions',
    summary: `Cleared ${removed} expired session${removed === 1 ? '' : 's'} from System maintenance.`,
    metadata: { removed }
  })

  return redirectWithNotice('/admin/system', {
    saved: `Cleared ${removed} expired session${removed === 1 ? '' : 's'}.`
  })
}

export async function buildCoreBackupJson(): Promise<string> {
  const [
    [users],
    [settings],
    [invites],
    [auditLogs],
    [uploads]
  ] = await Promise.all([
    sql`
      SELECT
        id, email, name, handle, role, avatar, banner, bio,
        location, city, tz, joined, website, online, presence,
        verified, is_admin, status, created_at, last_seen_at
      FROM users
      ORDER BY created_at ASC
    `,
    sql`SELECT key, value, updated_at, updated_by FROM admin_settings ORDER BY key ASC`,
    sql`SELECT id, code, email, role, max_uses, uses, note, created_by, created_at, expires_at, revoked_at FROM admin_invites ORDER BY created_at DESC`,
    sql`SELECT id, actor_id, actor_name, actor_handle, action, category, target_type, target_id, target_label, summary, metadata, created_at FROM admin_audit_logs ORDER BY created_at DESC LIMIT 500`,
    sql`SELECT id, key, filename, mime_type, size, width, height, created_at FROM uploads ORDER BY id DESC`
  ])

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      format: 'dforum-core-admin-backup-v1',
      note: 'Password hashes and active session tokens are intentionally excluded.',
      users: users ?? [],
      admin_settings: settings ?? [],
      admin_invites: invites ?? [],
      admin_audit_logs: auditLogs ?? [],
      uploads: uploads ?? []
    },
    null,
    2
  )
}
