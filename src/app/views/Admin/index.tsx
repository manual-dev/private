import { Avatar, Icon } from '#ui'
import { WindowContext } from '../Window/index.tsx'
import { getAdminOverviewData } from './api.ts'
import { AdminGate, AdminLayout, resolveAdminGate } from './layout.tsx'
import { formatBytes, formatRelativeTime } from './types.ts'
import * as css from './style.css'

export const route = '/admin'

export default async function AdminOverviewView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const data = await getAdminOverviewData()
  const { metrics, admins, recentAudit, recentMembers, settings, settingsUpdatedAt } = data
  const maintenanceOn = settings.maintenance_mode === 'true'
  const inviteOnly = settings.require_invite_code === 'true'
  const registrationOpen = settings.allow_registration !== 'false'
  const minPass = Number(settings.min_password_length || 8)

  const checks = [
    {
      ok: metrics.activeAdmins >= 2,
      label: 'Multiple active admins',
      meta: `${metrics.activeAdmins} active`,
      href: '/admin/users?status=admins'
    },
    {
      ok: minPass >= 8,
      label: 'Password policy (>= 8 chars)',
      meta: `${minPass} chars`,
      href: '/admin/settings/access'
    },
    {
      ok: metrics.expiredSessions === 0,
      label: 'Expired sessions cleared',
      meta: `${metrics.expiredSessions} stale`,
      href: '/admin/sessions?filter=expired'
    },
    {
      ok: Boolean(settings.terms_url && settings.privacy_url),
      label: 'Legal policy links set',
      meta: settings.terms_url && settings.privacy_url ? 'Configured' : 'Optional',
      href: '/admin/settings/policies'
    },
    {
      ok: !maintenanceOn,
      label: 'Workspace live status',
      meta: maintenanceOn ? 'Maintenance' : 'Open',
      href: '/admin/settings'
    }
  ]

  const context = (
    <WindowContext title='Workspace Health' label='Workspace health'>
      <div class={css.asideBody}>
        <div class={css.asideSection}>
          <div class={css.asideLabel}>Readiness checklist</div>
          <div class={css.kvList}>
            {checks.map((c) => (
              <a href={c.href} class={css.checkRow}>
                <Icon
                  name={c.ok ? 'check-circle' : 'warning'}
                  size={15}
                />
                <span>{c.label}</span>
                <span class={css.mono}>{c.meta}</span>
              </a>
            ))}
          </div>
        </div>

        <div class={css.asideSection}>
          <div class={css.asideLabel}>Current policy</div>
          <div class={css.kvList}>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Workspace</span>
              <span class={css.kvVal}>{settings.site_name}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Registration</span>
              <span class={css.kvVal}>
                {!registrationOpen ? 'Closed' : inviteOnly ? 'Invite only' : 'Open'}
              </span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Default role</span>
              <span class={css.kvVal}>{settings.default_role}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Session TTL</span>
              <span class={css.kvVal}>{settings.session_ttl_days} days</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Max upload</span>
              <span class={css.kvVal}>{settings.max_upload_mb} MB</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Settings saved</span>
              <span class={css.kvVal}>{formatRelativeTime(settingsUpdatedAt)}</span>
            </div>
          </div>
        </div>

        <div class={css.asideSection}>
          <div class={css.asideLabel}>Quick links</div>
          <div class={css.kvList}>
            <a href='/admin/settings' class={css.cardLink}>
              <span>Open workspace settings</span>
              <Icon name='arrow-right' size={12} />
            </a>
            <a href='/admin/system' class={css.cardLink}>
              <span>System diagnostics & backup</span>
              <Icon name='arrow-right' size={12} />
            </a>
          </div>
        </div>
      </div>
    </WindowContext>
  )

  return (
    <AdminLayout
      title='Overview'
      subtitle={settings.site_name}
      activePath='/admin'
      admin={admin}
      context={context}
      notice={
        maintenanceOn
          ? { warning: 'Maintenance mode is currently enabled in General settings.' }
          : undefined
      }
      headerActions={
        <a href='/admin/invites' class={css.ghostBtn}>
          <Icon name='user-plus' size={14} />
          <span>New invite</span>
        </a>
      }
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Admin overview</h1>
          <p class={css.pageSubtitle}>
            Live snapshot of members, access, sessions, storage, and administrative activity.
          </p>
        </div>
        <div class={css.pageActions}>
          <a href='/admin/users' class={css.primaryBtn}>
            <Icon name='users' size={14} />
            <span>Manage members</span>
          </a>
        </div>
      </div>

      <section class={css.kpiGrid} aria-label='Key metrics'>
        <a href='/admin/users' class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Members</span>
            <Icon name='users' size={14} />
          </div>
          <div class={css.kpiValue}>{metrics.totalUsers}</div>
          <div class={css.kpiMeta}>
            {metrics.activeUsers} active · {metrics.suspendedUsers} suspended
          </div>
        </a>

        <a href='/admin/users?status=admins' class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Administrators</span>
            <Icon name='shield-check' size={14} />
          </div>
          <div class={css.kpiValue}>{metrics.activeAdmins}</div>
          <div class={css.kpiMeta}>{metrics.onlineUsers} members online</div>
        </a>

        <a href='/admin/sessions' class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Active sessions</span>
            <Icon name='lock' size={14} />
          </div>
          <div class={css.kpiValue}>{metrics.activeSessions}</div>
          <div class={css.kpiMeta}>{metrics.expiredSessions} expired awaiting purge</div>
        </a>

        <a href='/admin/invites' class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Open invites</span>
            <Icon name='user-plus' size={14} />
          </div>
          <div class={css.kpiValue}>{metrics.openInvites}</div>
          <div class={css.kpiMeta}>{metrics.inviteUses} total redemptions</div>
        </a>

        <a href='/admin/storage' class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Uploads storage</span>
            <Icon name='hard-drives' size={14} />
          </div>
          <div class={css.kpiValue}>{formatBytes(metrics.uploadBytes)}</div>
          <div class={css.kpiMeta}>{metrics.uploadCount} stored files</div>
        </a>

        <a href='/admin/audit' class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Audit events</span>
            <Icon name='clock-counter-clockwise' size={14} />
          </div>
          <div class={css.kpiValue}>{metrics.auditEvents}</div>
          <div class={css.kpiMeta}>Tracked admin changes</div>
        </a>
      </section>

      <section class={css.quickGrid} aria-label='Quick actions'>
        <a href='/admin/users' class={css.quickLink}>
          <span class={css.quickIcon}><Icon name='user-plus' size={14} /></span>
          <span class={css.personMeta}>
            <span class={css.quickTitle}>Members</span>
            <span class={css.quickSub}>Roles, access & sessions</span>
          </span>
          <Icon name='caret-right' size={13} />
        </a>
        <a href='/admin/invites' class={css.quickLink}>
          <span class={css.quickIcon}><Icon name='key' size={14} /></span>
          <span class={css.personMeta}>
            <span class={css.quickTitle}>Invite codes</span>
            <span class={css.quickSub}>Issue & revoke onboarding</span>
          </span>
          <Icon name='caret-right' size={13} />
        </a>
        <a href='/admin/settings' class={css.quickLink}>
          <span class={css.quickIcon}><Icon name='sliders-horizontal' size={14} /></span>
          <span class={css.personMeta}>
            <span class={css.quickTitle}>Settings</span>
            <span class={css.quickSub}>6 configuration sections</span>
          </span>
          <Icon name='caret-right' size={13} />
        </a>
        <a href='/admin/system' class={css.quickLink}>
          <span class={css.quickIcon}><Icon name='download-simple' size={14} /></span>
          <span class={css.personMeta}>
            <span class={css.quickTitle}>System & backup</span>
            <span class={css.quickSub}>Diagnostics & JSON export</span>
          </span>
          <Icon name='caret-right' size={13} />
        </a>
      </section>

      <div class={css.splitGrid}>
        <section class={css.card}>
          <header class={css.cardHead}>
            <div>
              <h2 class={css.cardTitle}>Recent admin activity</h2>
              <p class={css.cardSub}>Latest actions recorded across the console</p>
            </div>
            <a href='/admin/audit' class={css.cardLink}>
              <span>View log</span>
              <Icon name='arrow-right' size={12} />
            </a>
          </header>
          <div class={css.list}>
            {recentAudit.length === 0 ? (
              <div class={css.empty}>
                <Icon name='clock-counter-clockwise' size={20} />
                <div class={css.emptyTitle}>No activity recorded yet</div>
              </div>
            ) : (
              recentAudit.map((entry) => (
                <a
                  href={`/admin/audit?entry=${encodeURIComponent(entry.id)}`}
                  class={css.listRow}
                >
                  <div class={css.kvRow}>
                    <div class={css.personMeta}>
                      <span class={css.personName}>{entry.summary}</span>
                      <span class={css.personSub}>
                        {entry.actor_name} ({entry.actor_handle}) · {entry.action}
                      </span>
                    </div>
                    <div class={css.inlineBadges}>
                      <span class={css.badge}>{entry.category}</span>
                      <span class={css.mono}>{formatRelativeTime(entry.created_at)}</span>
                    </div>
                  </div>
                </a>
              ))
            )}
          </div>
        </section>

        <div class={css.form}>
          <section class={css.card}>
            <header class={css.cardHead}>
              <div>
                <h2 class={css.cardTitle}>Administrators</h2>
                <p class={css.cardSub}>Accounts with console privileges</p>
              </div>
              <a href='/admin/users?status=admins' class={css.cardLink}>
                <span>Manage</span>
                <Icon name='arrow-right' size={12} />
              </a>
            </header>
            <div class={css.list}>
              {admins.map((member) => (
                <a
                  href={`/admin/users?selected=${encodeURIComponent(member.id)}`}
                  class={css.listRow}
                >
                  <div class={css.kvRow}>
                    <div class={css.personCell}>
                      <Avatar src={member.avatar} alt={member.name} size={32} class={css.avatar} />
                      <div class={css.personMeta}>
                        <span class={css.personName}>{member.name}</span>
                        <span class={css.personSub}>
                          {member.handle} · {member.role}
                        </span>
                      </div>
                    </div>
                    <span class={member.status === 'active' ? css.badgeOk : css.badgeDanger}>
                      {member.status}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </section>

          <section class={css.card}>
            <header class={css.cardHead}>
              <div>
                <h2 class={css.cardTitle}>Newest members</h2>
                <p class={css.cardSub}>Most recently created accounts</p>
              </div>
              <a href='/admin/users?sort=newest' class={css.cardLink}>
                <span>Directory</span>
                <Icon name='arrow-right' size={12} />
              </a>
            </header>
            <div class={css.list}>
              {recentMembers.map((member) => (
                <a
                  href={`/admin/users?selected=${encodeURIComponent(member.id)}`}
                  class={css.listRow}
                >
                  <div class={css.kvRow}>
                    <div class={css.personCell}>
                      <Avatar src={member.avatar} alt={member.name} size={30} class={css.avatar} />
                      <div class={css.personMeta}>
                        <span class={css.personName}>{member.name}</span>
                        <span class={css.personSub}>{member.handle}</span>
                      </div>
                    </div>
                    <span class={css.mono}>{member.joined}</span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  )
}
