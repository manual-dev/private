import { Avatar, Icon } from '#ui'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { getOverviewData } from './data.ts'
import * as css from './style.css'

export const route = '/admin'

export default async function AdminOverviewView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { stats, admins, recentActivity, config } = await getOverviewData()

  const attention: Array<{ text: string; action: string; href: string }> = []
  if (config.maintenance_mode) {
    attention.push({
      text: 'Maintenance mode is currently turned on — sign-ups are paused.',
      action: 'General settings',
      href: '/admin/settings'
    })
  }
  if (stats.activeAdmins <= 1) {
    attention.push({
      text: 'Only one active administrator account exists. Consider promoting a backup.',
      action: 'Manage members',
      href: '/admin/users'
    })
  }
  if (!config.allow_registration) {
    attention.push({
      text: 'New member registration is currently closed.',
      action: 'Access settings',
      href: '/admin/settings/access'
    })
  }
  if (stats.expiredSessions > 0) {
    attention.push({
      text: `${stats.expiredSessions} expired session${stats.expiredSessions === 1 ? '' : 's'} can be cleared.`,
      action: 'Review sessions',
      href: '/admin/sessions?filter=expired'
    })
  }

  const registrationLabel = config.maintenance_mode
    ? 'Paused (maintenance)'
    : !config.allow_registration
      ? 'Closed'
      : config.require_invite_code
        ? 'Invite only'
        : 'Open'

  return (
    <AdminLayout
      title='Overview'
      activePath='/admin'
      admin={admin}
      actions={
        <a href='/admin/invites' class={base.ghostBtn}>
          <Icon name='plus' size={13} />
          <span>New invite</span>
        </a>
      }
    >
      <section class={css.summaryStrip} aria-label='Workspace summary'>
        <a href='/admin/users' class={css.summaryItem}>
          <span class={css.summaryLabel}>Members</span>
          <span class={css.summaryNum}>{stats.totalUsers}</span>
          <span class={css.summaryHint}>
            {stats.suspendedUsers > 0
              ? `${stats.activeUsers} active · ${stats.suspendedUsers} suspended`
              : `${stats.activeUsers} active`}
          </span>
        </a>

        <a href='/admin/users?status=admins' class={css.summaryItem}>
          <span class={css.summaryLabel}>Administrators</span>
          <span class={css.summaryNum}>{stats.activeAdmins}</span>
          <span class={css.summaryHint}>Active console access</span>
        </a>

        <a href='/admin/invites' class={css.summaryItem}>
          <span class={css.summaryLabel}>Open invites</span>
          <span class={css.summaryNum}>{stats.openInvites}</span>
          <span class={css.summaryHint}>Ready to share</span>
        </a>

        <a href='/admin/sessions' class={css.summaryItem}>
          <span class={css.summaryLabel}>Active sessions</span>
          <span class={css.summaryNum}>{stats.activeSessions}</span>
          <span class={css.summaryHint}>Signed-in devices</span>
        </a>
      </section>

      {attention.length > 0 ? (
        <section class={base.section}>
          <header class={base.sectionHead}>
            <h2 class={base.sectionTitle}>Needs attention</h2>
          </header>
          <div class={base.ledger}>
            {attention.map((item) => (
              <a href={item.href} class={css.attentionRow}>
                <Icon name='warning' size={15} class={css.attentionIcon} />
                <span>{item.text}</span>
                <span class={base.sectionLink}>{item.action} →</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section class={base.section}>
        <header class={base.sectionHead}>
          <h2 class={base.sectionTitle}>Current access policy</h2>
          <a href='/admin/settings/access' class={base.sectionLink}>Edit →</a>
        </header>
        <div class={css.policyGrid}>
          <div class={css.policyItem}>
            <span class={css.policyKey}>Registration</span>
            <span class={css.policyVal}>{registrationLabel}</span>
          </div>
          <div class={css.policyItem}>
            <span class={css.policyKey}>Default role</span>
            <span class={css.policyVal}>{config.default_role}</span>
          </div>
          <div class={css.policyItem}>
            <span class={css.policyKey}>Session lifetime</span>
            <span class={css.policyVal}>{config.session_ttl_days} days</span>
          </div>
        </div>
      </section>

      <section class={base.section}>
        <header class={base.sectionHead}>
          <h2 class={base.sectionTitle}>Administrators</h2>
          <a href='/admin/users?status=admins' class={base.sectionLink}>All members →</a>
        </header>
        <div class={base.ledger}>
          {admins.map((member) => (
            <a
              href={`/admin/users?member=${encodeURIComponent(member.id)}`}
              class={`${base.ledgerRow} ${css.adminRowCols}`}
            >
              <div class={base.personCell}>
                <Avatar src={member.avatar} alt={member.name} size={32} class={base.avatar} />
                <div class={base.personMeta}>
                  <span class={base.personName}>{member.name}</span>
                  <span class={base.personSub}>{member.handle}</span>
                </div>
              </div>
              <span class={`${base.muted} ${base.hideSm}`}>{member.role}</span>
              <span class={member.status === 'active' ? base.statusOk : base.statusDanger}>
                <span class={base.dot} aria-hidden='true' />
                {member.status === 'active' ? 'Active' : 'Suspended'}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section class={base.section}>
        <header class={base.sectionHead}>
          <h2 class={base.sectionTitle}>Recent activity</h2>
          <a href='/admin/audit' class={base.sectionLink}>View all →</a>
        </header>
        <div class={base.ledger}>
          {recentActivity.length === 0 ? (
            <div class={base.empty}>No admin actions recorded yet.</div>
          ) : (
            recentActivity.map((entry) => (
              <a
                href={`/admin/audit?entry=${encodeURIComponent(entry.id)}`}
                class={`${base.ledgerRow} ${css.activityRowCols}`}
              >
                <span class={css.activityText}>{entry.summary}</span>
                <span class={`${css.activityMeta} ${base.hideSm}`}>{entry.actor_name}</span>
                <span class={base.mono}>{formatRelativeTime(entry.created_at)}</span>
              </a>
            ))
          )}
        </div>
      </section>
    </AdminLayout>
  )
}
