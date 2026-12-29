import { Form, Icon } from '#ui'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { purgeExpiredSessionsAction } from '../Sessions/api.ts'
import { getOverviewData } from './data.ts'
import * as css from './style.css'

export const route = '/admin'

function registrationBadge(config: {
  maintenance_mode: boolean
  allow_registration: boolean
  require_invite_code: boolean
}): { label: string; cls: string } {
  if (config.maintenance_mode) return { label: 'Maintenance', cls: base.pillWarn }
  if (!config.allow_registration) return { label: 'Sign-ups paused', cls: base.pillDel }
  if (config.require_invite_code) return { label: 'Invite only', cls: base.pillAccent }
  return { label: 'Open sign-ups', cls: base.pillDone }
}

function activityVisual(category: string): { icon: string; tone: string } {
  if (category === 'security') return { icon: 'shield-warning', tone: base.iconTileWarn }
  if (category === 'members') return { icon: 'users', tone: base.iconTileAccent }
  if (category === 'invites') return { icon: 'user-plus', tone: base.iconTileDone }
  if (category === 'sessions') return { icon: 'lock', tone: base.iconTile }
  return { icon: 'sliders-horizontal', tone: base.iconTileAccent }
}

export default async function AdminOverviewView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { stats, admins, recentActivity, toggleControls, config } = await getOverviewData()
  const regBadge = registrationBadge(config)

  const attentionItems: Array<{
    key: string
    icon: string
    title: string
    sub: string
    actionHref?: string
    actionLabel?: string
    purgeForm?: boolean
  }> = []

  if (config.maintenance_mode) {
    attentionItems.push({
      key: 'maint',
      icon: 'warning',
      title: 'Maintenance mode is active',
      sub: config.maintenance_message || 'New sign-ups are paused and sign-in shows a notice.',
      actionHref: '/admin/settings/general',
      actionLabel: 'Review'
    })
  }
  if (stats.activeAdmins <= 1) {
    attentionItems.push({
      key: 'admin-single',
      icon: 'shield-warning',
      title: 'Only one active administrator',
      sub: 'Promote a backup member to avoid losing workspace access.',
      actionHref: '/admin/users',
      actionLabel: 'Open members'
    })
  }
  if (stats.expiredSessions > 0) {
    attentionItems.push({
      key: 'expired',
      icon: 'broom',
      title: `${stats.expiredSessions} expired session${stats.expiredSessions === 1 ? '' : 's'}`,
      sub: 'Clear stale session records from the database.',
      purgeForm: true
    })
  }
  if (stats.suspendedUsers > 0) {
    attentionItems.push({
      key: 'suspended',
      icon: 'prohibit',
      title: `${stats.suspendedUsers} suspended account${stats.suspendedUsers === 1 ? '' : 's'}`,
      sub: 'Review suspended members and restore or remove them.',
      actionHref: '/admin/users?status=suspended',
      actionLabel: 'Inspect'
    })
  }

  const headline =
    attentionItems.length === 0
      ? 'Everything looks calm'
      : `${attentionItems.length} item${attentionItems.length === 1 ? '' : 's'} need a look`

  return (
    <AdminLayout
      title='Overview'
      activePath='/admin'
      admin={admin}
      actions={
        <a href='/admin/invites' class={base.primaryBtn}>
          <Icon name='user-plus' size={13} />
          <span>Invite</span>
        </a>
      }
    >
      <section class={css.hero}>
        <div class={css.heroText}>
          <div class={css.heroMeta}>
            <span class={base.eyebrow}>{`Workspace · ${config.site_name}`}</span>
            <span class={regBadge.cls}>
              <span class={base.dot} />
              <span>{regBadge.label}</span>
            </span>
          </div>
          <h1 class={css.heroTitle}>{headline}</h1>
          <p class={css.heroSub}>
            {`${stats.activeUsers} active members, ${stats.activeSessions} signed-in sessions, and ${stats.openInvites} open invite codes.`}
          </p>
        </div>

        <form method='get' action='/admin/settings' class={css.heroSearch}>
          <label class={base.searchPill}>
            <Icon name='magnifying-glass' size={14} />
            <input
              type='search'
              name='q'
              placeholder='Jump to a setting…'
              aria-label='Search settings'
            />
          </label>
        </form>
      </section>

      {attentionItems.length > 0 ? (
        <section class={css.attentionList} aria-label='Needs attention'>
          {attentionItems.map((item) => (
            <div class={css.attentionCard}>
              <span class={`${base.iconTile} ${base.iconTileWarn}`}>
                <Icon name={item.icon} size={16} />
              </span>
              <div class={css.attentionBody}>
                <span class={css.attentionTitle}>{item.title}</span>
                <span class={css.attentionSub}>{item.sub}</span>
              </div>
              {item.purgeForm ? (
                <Form action={purgeExpiredSessionsAction}>
                  <button type='submit' class={base.ghostBtn}>Clear expired</button>
                </Form>
              ) : (
                <a href={item.actionHref} class={base.ghostBtn}>{item.actionLabel}</a>
              )}
            </div>
          ))}
        </section>
      ) : null}

      <section class={css.drillGrid} aria-label='Workspace sections'>
        <a href='/admin/users' class={css.drillCard}>
          <span class={`${base.iconTileLg} ${base.iconTileAccent}`}>
            <Icon name='users' size={18} />
          </span>
          <div class={css.drillBody}>
            <span class={css.drillLabel}>Members</span>
            <span class={css.drillValue}>{stats.totalUsers}</span>
            <span class={css.drillSub}>
              {`${stats.activeAdmins} admin${stats.activeAdmins === 1 ? '' : 's'} · ${stats.activeUsers} active`}
            </span>
          </div>
          <Icon name='caret-right' size={15} class={css.drillCaret} />
        </a>

        <a href='/admin/invites' class={css.drillCard}>
          <span class={`${base.iconTileLg} ${base.iconTileDone}`}>
            <Icon name='ticket' size={18} />
          </span>
          <div class={css.drillBody}>
            <span class={css.drillLabel}>Invites</span>
            <span class={css.drillValue}>{stats.openInvites}</span>
            <span class={css.drillSub}>
              {`open of ${stats.totalInvites} total`}
            </span>
          </div>
          <Icon name='caret-right' size={15} class={css.drillCaret} />
        </a>

        <a href='/admin/sessions' class={css.drillCard}>
          <span class={`${base.iconTileLg} ${base.iconTile}`}>
            <Icon name='devices' size={18} />
          </span>
          <div class={css.drillBody}>
            <span class={css.drillLabel}>Sessions</span>
            <span class={css.drillValue}>{stats.activeSessions}</span>
            <span class={css.drillSub}>
              {stats.expiredSessions > 0 ? `${stats.expiredSessions} expired` : 'No expired sessions'}
            </span>
          </div>
          <Icon name='caret-right' size={15} class={css.drillCaret} />
        </a>

        <a href='/admin/audit' class={css.drillCard}>
          <span class={`${base.iconTileLg} ${base.iconTileAccent}`}>
            <Icon name='clock-counter-clockwise' size={18} />
          </span>
          <div class={css.drillBody}>
            <span class={css.drillLabel}>Activity</span>
            <span class={css.drillValue}>{stats.totalEvents}</span>
            <span class={css.drillSub}>recorded admin events</span>
          </div>
          <Icon name='caret-right' size={15} class={css.drillCaret} />
        </a>
      </section>

      {toggleControls.length > 0 ? (
        <section class={css.controlsSection} aria-label='Live workspace controls'>
          <div class={css.sectionBar}>
            <h2 class={css.sectionTitle}>Live controls</h2>
            <a href='/admin/settings' class={base.cardLink}>
              <span>All settings</span>
              <Icon name='arrow-right' size={12} />
            </a>
          </div>
          <div class={css.controlsGrid}>
            {toggleControls.map((ctrl) => {
              const isOn = ctrl.value === 'true'
              const warnOn = ctrl.key === 'maintenance_mode' && isOn
              return (
                <a href={`/admin/settings/${ctrl.section}`} class={css.controlTile}>
                  <div class={css.controlTop}>
                    <span class={`${base.iconTileSm} ${warnOn ? base.iconTileWarn : isOn ? base.iconTileDone : base.iconTile}`}>
                      <Icon name={ctrl.icon || 'toggle-right'} size={14} />
                    </span>
                    <span class={warnOn ? base.pillWarn : isOn ? base.pillDone : base.pill}>
                      <span class={base.dot} />
                      <span>{isOn ? 'On' : 'Off'}</span>
                    </span>
                  </div>
                  <span class={css.controlName}>{ctrl.label}</span>
                </a>
              )
            })}
          </div>
        </section>
      ) : null}

      <section class={css.splitGrid}>
        <div class={base.card}>
          <div class={base.cardHead}>
            <span class={`${base.iconTileSm} ${base.iconTileAccent}`}>
              <Icon name='shield-check' size={14} />
            </span>
            <div class={base.cardHeadText}>
              <h2 class={base.cardTitle}>Administrators</h2>
              <span class={base.cardSub}>{`${admins.length} account${admins.length === 1 ? '' : 's'} with access`}</span>
            </div>
            <a href='/admin/users?status=admins' class={base.cardLink}>
              <span>Manage</span>
              <Icon name='caret-right' size={12} />
            </a>
          </div>
          <div class={css.rosterList}>
            {admins.map((member) => (
              <a href={`/admin/users?member=${encodeURIComponent(member.id)}`} class={css.rosterRow}>
                <img src={member.avatar} alt='' width={36} height={36} class={base.avatar} />
                <div class={css.rosterMeta}>
                  <span class={css.rosterName}>{member.name}</span>
                  <span class={css.rosterSub}>{`${member.handle} · ${member.role}`}</span>
                </div>
                <span class={member.status === 'active' ? base.pillDone : base.pillWarn}>
                  <span class={base.dot} />
                  <span>{member.status === 'active' ? 'Active' : 'Suspended'}</span>
                </span>
              </a>
            ))}
          </div>
        </div>

        <div class={base.card}>
          <div class={base.cardHead}>
            <span class={`${base.iconTileSm} ${base.iconTile}`}>
              <Icon name='clock-counter-clockwise' size={14} />
            </span>
            <div class={base.cardHeadText}>
              <h2 class={base.cardTitle}>Recent activity</h2>
              <span class={base.cardSub}>Latest administrative changes</span>
            </div>
            <a href='/admin/audit' class={base.cardLink}>
              <span>Full log</span>
              <Icon name='caret-right' size={12} />
            </a>
          </div>
          {recentActivity.length === 0 ? (
            <div class={base.empty}>
              <Icon name='clock-counter-clockwise' size={22} />
              <span class={base.emptyTitle}>No activity yet</span>
            </div>
          ) : (
            <div class={css.timeline}>
              {recentActivity.map((entry) => {
                const vis = activityVisual(entry.category)
                return (
                  <div class={css.timelineRow}>
                    <span class={`${base.iconTileSm} ${vis.tone}`}>
                      <Icon name={vis.icon} size={13} />
                    </span>
                    <div class={css.timelineBody}>
                      <span class={css.timelineSummary}>{entry.summary}</span>
                      <span class={css.timelineActor}>{entry.actor_name}</span>
                    </div>
                    <span class={css.timelineTime}>{formatRelativeTime(entry.created_at)}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </AdminLayout>
  )
}
