import { getContext, setCsrfCookie } from '#context'
import { Form, Icon } from '#ui'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { purgeExpiredSessionsAction } from '../Sessions/api.ts'
import { saveSettingAction } from '../Settings/api.ts'
import { actionUrl } from '../shared/settings.ts'
import { getOverviewData } from './data.ts'
import * as css from './style.css'

export const route = '/admin'

function registrationState(config: {
  maintenance_mode: boolean
  allow_registration: boolean
  require_invite_code: boolean
}): { label: string; short: string; dot: string } {
  if (config.maintenance_mode) return { label: 'Maintenance mode', short: 'Maintenance', dot: css.dotWarn }
  if (!config.allow_registration) return { label: 'Sign-ups paused', short: 'Paused', dot: css.dotDel }
  if (config.require_invite_code) return { label: 'Invite only', short: 'Invite only', dot: css.dotAccent }
  return { label: 'Open sign-ups', short: 'Open', dot: css.dotDone }
}

function feedDotClass(category: string): string {
  if (category === 'security') return `${css.feedDot} ${css.feedDotSecurity}`
  if (category === 'members') return `${css.feedDot} ${css.feedDotMembers}`
  if (category === 'invites') return `${css.feedDot} ${css.feedDotInvites}`
  return css.feedDot
}

export default async function AdminOverviewView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  setCsrfCookie(getContext())

  const { stats, admins, recentActivity, toggleControls, config } = await getOverviewData()
  const regState = registrationState(config)
  const saveUrl = actionUrl(saveSettingAction, '/api?fn=admin/settings/saveSettingAction')

  const attentionItems: Array<{
    title: string
    sub: string
    actionHref?: string
    actionLabel?: string
    purgeForm?: boolean
  }> = []

  if (config.maintenance_mode) {
    attentionItems.push({
      title: 'Maintenance mode is active',
      sub: config.maintenance_message || 'New sign-ups are paused and sign-in shows a notice.',
      actionHref: '/admin/settings/general',
      actionLabel: 'Review'
    })
  }
  if (stats.activeAdmins <= 1) {
    attentionItems.push({
      title: 'Only one active administrator',
      sub: 'Promote a backup member so access is never locked out.',
      actionHref: '/admin/users',
      actionLabel: 'Members'
    })
  }
  if (stats.expiredSessions > 0) {
    attentionItems.push({
      title: `${stats.expiredSessions} expired session${stats.expiredSessions === 1 ? '' : 's'}`,
      sub: 'Clear stale session rows from the database.',
      purgeForm: true
    })
  }
  if (stats.suspendedUsers > 0) {
    attentionItems.push({
      title: `${stats.suspendedUsers} suspended account${stats.suspendedUsers === 1 ? '' : 's'}`,
      sub: 'Review suspended members to restore or remove.',
      actionHref: '/admin/users?status=suspended',
      actionLabel: 'Inspect'
    })
  }

  return (
    <AdminLayout
      title='Overview'
      activePath='/admin'
      admin={admin}
      actions={
        <a href='/admin/invites' class={base.primaryBtn}>
          <Icon name='plus' size={13} />
          <span>New invite</span>
        </a>
      }
    >
      <header class={css.masthead}>
        <div class={css.mastheadCopy}>
          <div class={css.mastheadTop}>
            <h1 class={css.title}>{config.site_name}</h1>
            <span class={css.statusLine}>
              <span class={regState.dot} />
              <span>{regState.label}</span>
            </span>
          </div>
          <p class={css.subtitle}>
            {config.site_tagline || 'Workspace overview and live access controls.'}
          </p>
        </div>

        <form method='get' action='/admin/settings'>
          <label class={base.searchPill}>
            <Icon name='magnifying-glass' size={14} />
            <input
              type='search'
              name='q'
              placeholder='Find a setting…'
              aria-label='Search settings'
            />
          </label>
        </form>
      </header>

      <nav class={css.metricStrip} aria-label='Workspace totals'>
        <a href='/admin/users' class={css.metricCell}>
          <span class={css.metricLabel}>Members</span>
          <span class={css.metricValue}>{stats.totalUsers}</span>
          <span class={css.metricSub}>{`${stats.activeAdmins} admin${stats.activeAdmins === 1 ? '' : 's'}`}</span>
        </a>
        <a href='/admin/invites' class={css.metricCell}>
          <span class={css.metricLabel}>Open invites</span>
          <span class={css.metricValue}>{stats.openInvites}</span>
          <span class={css.metricSub}>{`${stats.totalInvites} total`}</span>
        </a>
        <a href='/admin/sessions' class={css.metricCell}>
          <span class={css.metricLabel}>Active sessions</span>
          <span class={css.metricValue}>{stats.activeSessions}</span>
          <span class={css.metricSub}>
            {stats.expiredSessions > 0 ? `${stats.expiredSessions} expired` : 'signed in now'}
          </span>
        </a>
        <a href='/admin/audit' class={css.metricCell}>
          <span class={css.metricLabel}>Activity</span>
          <span class={css.metricValue}>{stats.totalEvents}</span>
          <span class={css.metricSub}>logged events</span>
        </a>
      </nav>

      {attentionItems.length > 0 ? (
        <section class={css.attentionStack} aria-label='Needs attention'>
          {attentionItems.map((item) => (
            <div class={css.attentionRow}>
              <span class={css.dotWarn} />
              <div class={css.attentionCopy}>
                <span class={css.attentionTitle}>{item.title}</span>
                <span class={css.attentionSub}>{item.sub}</span>
              </div>
              {item.purgeForm ? (
                <Form action={purgeExpiredSessionsAction}>
                  <button type='submit' class={base.ghostBtn}>Clear</button>
                </Form>
              ) : (
                <a href={item.actionHref} class={base.ghostBtn}>{item.actionLabel}</a>
              )}
            </div>
          ))}
        </section>
      ) : null}

      <div class={css.layoutGrid}>
        <div class={css.mainCol}>
          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Recent activity</h2>
              <a href='/admin/audit' class={css.sectionLink}>View all</a>
            </div>
            {recentActivity.length === 0 ? (
              <div class={css.emptyLine}>No activity recorded yet.</div>
            ) : (
              <div class={css.feed}>
                {recentActivity.map((entry) => (
                  <div class={css.feedRow}>
                    <span class={feedDotClass(entry.category)} />
                    <div class={css.feedBody}>
                      <span class={css.feedSummary}>{entry.summary}</span>
                      <span class={css.feedMeta}>{entry.actor_name}</span>
                    </div>
                    <span class={css.feedTime}>{formatRelativeTime(entry.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {toggleControls.length > 0 ? (
            <section class={css.section}>
              <div class={css.sectionHead}>
                <h2 class={css.sectionTitle}>Quick controls</h2>
                <a href='/admin/settings' class={css.sectionLink}>All settings</a>
              </div>
              <div class={css.controlList}>
                {toggleControls.map((ctrl) => (
                  <div class={css.controlRow} data-setting-row=''>
                    <div class={css.controlCopy}>
                      <div class={css.controlLabelRow}>
                        <label for={`ov-${ctrl.key}`} class={css.controlLabel}>{ctrl.label}</label>
                        <span class={css.controlState} aria-hidden='true' />
                      </div>
                      <span class={css.controlError} data-setting-error='' hidden />
                    </div>
                    <input
                      id={`ov-${ctrl.key}`}
                      type='checkbox'
                      checked={ctrl.value === 'true'}
                      class={base.switch}
                      aria-label={ctrl.label}
                      data-setting-key={ctrl.key}
                      data-save-url={saveUrl}
                      onchange={browser.saveSettingControl}
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <div class={css.sideCol}>
          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Access posture</h2>
              <a href='/admin/settings/access' class={css.sectionLink}>Configure</a>
            </div>
            <div class={css.ledger}>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Sign-ups</span>
                <span class={css.ledgerVal}>{regState.short}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Default role</span>
                <span class={css.ledgerVal}>{config.default_role}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Password min</span>
                <span class={css.ledgerVal}>{`${config.min_password_length} chars`}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Session lifetime</span>
                <span class={css.ledgerVal}>{`${config.session_ttl_days} days`}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Max sessions</span>
                <span class={css.ledgerVal}>{config.max_sessions_per_user}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Timezone</span>
                <span class={css.ledgerVal}>{config.default_timezone}</span>
              </div>
            </div>
          </section>

          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Administrators</h2>
              <a href='/admin/users?status=admins' class={css.sectionLink}>Manage</a>
            </div>
            <div class={css.roster}>
              {admins.map((member) => (
                <a href={`/admin/users?member=${encodeURIComponent(member.id)}`} class={css.rosterRow}>
                  <img src={member.avatar} alt='' width={32} height={32} class={base.avatar} />
                  <div class={css.rosterMeta}>
                    <span class={css.rosterName}>{member.name}</span>
                    <span class={css.rosterHandle}>{member.handle}</span>
                  </div>
                  <span class={member.status === 'active' ? css.dotDone : css.dotWarn} />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  )
}
