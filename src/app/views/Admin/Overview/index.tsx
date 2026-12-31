import { getSession, surql } from '#database'
import { getContext, setCsrfCookie } from '#context'
import { Avatar, Button, Form, SearchPill, Switch } from '#sense'
import { Icon } from '#ui'
import {
  getWorkspaceConfig,
  listSettingRecords
} from '../../../lib/workspace.ts'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as sharedBrowser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import { purgeExpiredSessionsAction } from '../Sessions/api.ts'
import { saveSettingAction } from '../Settings/api.ts'
import { actionUrl } from '../shared/settings.ts'
import * as css from './style.css'

import type { SettingRecord } from '../../../lib/workspace.ts'
import type { AuditEntry } from '../shared/audit.ts'

export const route = '/admin'

interface OverviewAdmin {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  status: string
  last_seen_at: string | null
}

async function getOverviewData() {
  const db = await getSession()
  const [
    [userStatsRows, sessionStatsRows, inviteStatsRows, adminRows, auditRows, auditTotalRows],
    workspace,
    allSettings
  ] = await Promise.all([
    db
      .query<
        [
          Array<{
            totalUsers: number
            activeUsers: number
            activeAdmins: number
            suspendedUsers: number
          }>,
          Array<{ activeSessions: number; expiredSessions: number }>,
          Array<{ openInvites: number; totalInvites: number }>,
          OverviewAdmin[],
          AuditEntry[],
          Array<{ total: number }>
        ]
      >(surql`
        SELECT
          count() AS totalUsers,
          count(status = 'active') AS activeUsers,
          count(is_admin = true AND status = 'active') AS activeAdmins,
          count(status = 'suspended') AS suspendedUsers
        FROM user GROUP ALL;
        SELECT
          count(revoked_at = NONE AND expires_at > time::now()) AS activeSessions,
          count(revoked_at != NONE OR expires_at <= time::now()) AS expiredSessions
        FROM auth_session GROUP ALL;
        SELECT
          count(revoked_at = NONE AND uses < max_uses AND (expires_at = NONE OR expires_at > time::now())) AS openInvites,
          count() AS totalInvites
        FROM admin_invite GROUP ALL;
        SELECT
          record::id(id) AS id,
          name, handle, role, avatar, status,
          IF last_seen_at != NONE { <string> last_seen_at } ELSE { NONE } AS last_seen_at
        FROM user WHERE is_admin = true ORDER BY status ASC, name ASC;
        SELECT
          record::id(id) AS id,
          IF actor != NONE { record::id(actor) } ELSE { NONE } AS actor,
          actor_name, actor_handle, action, category,
          target_type, target_id, target_label, summary, metadata,
          <string> created_at AS created_at
        FROM admin_audit_log ORDER BY created_at DESC LIMIT 6;
        SELECT count() AS total FROM admin_audit_log GROUP ALL;
      `)
      .collect(),
    getWorkspaceConfig(),
    listSettingRecords()
  ])

  const uStats = userStatsRows?.[0]
  const sStats = sessionStatsRows?.[0]
  const iStats = inviteStatsRows?.[0]
  const auditTotalRow = auditTotalRows?.[0]

  const toggleControls: SettingRecord[] = allSettings.filter(
    (setting) => setting.input_type === 'toggle'
  )

  return {
    stats: {
      totalUsers: Number(uStats?.totalUsers ?? 0),
      activeUsers: Number(uStats?.activeUsers ?? 0),
      activeAdmins: Number(uStats?.activeAdmins ?? 0),
      suspendedUsers: Number(uStats?.suspendedUsers ?? 0),
      activeSessions: Number(sStats?.activeSessions ?? 0),
      expiredSessions: Number(sStats?.expiredSessions ?? 0),
      openInvites: Number(iStats?.openInvites ?? 0),
      totalInvites: Number(iStats?.totalInvites ?? 0),
      totalEvents: Number(auditTotalRow?.total ?? 0)
    },
    admins: adminRows ?? [],
    recentActivity: auditRows ?? [],
    toggleControls,
    config: workspace.config
  }
}

function registrationState(config: {
  maintenance_mode: boolean
  allow_registration: boolean
  require_invite_code: boolean
}): {
  label: string
  short: string
  tone: 'warn' | 'del' | 'accent' | 'done'
} {
  if (config.maintenance_mode) {
    return {
      label: 'Maintenance mode',
      short: 'Maintenance',
      tone: 'warn'
    }
  }
  if (!config.allow_registration) {
    return { label: 'Sign-ups paused', short: 'Paused', tone: 'del' }
  }
  if (config.require_invite_code) {
    return {
      label: 'Invite only',
      short: 'Invite only',
      tone: 'accent'
    }
  }
  return { label: 'Open sign-ups', short: 'Open', tone: 'done' }
}

export default async function AdminOverviewView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  setCsrfCookie(getContext())

  const { stats, admins, recentActivity, toggleControls, config } =
    await getOverviewData()
  const regState = registrationState(config)
  const saveUrl = actionUrl(
    saveSettingAction,
    '/api?fn=admin/settings/saveSettingAction'
  )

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
      sub:
        config.maintenance_message ||
        'New sign-ups are paused and sign-in shows a notice.',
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
        <Button
          primary
          sm
          href='/admin/invites'
          leading={
            <Icon
              name='plus'
              size={13}
            />
          }
        >
          New invite
        </Button>
      }
    >
      <header class={css.masthead}>
        <div class={css.mastheadCopy}>
          <div class={css.mastheadTop}>
            <h1 class={css.title}>{config.site_name}</h1>
            <span class={css.statusLine}>
              <span
                class={css.dot}
                data-tone={regState.tone}
              />
              <span>{regState.label}</span>
            </span>
          </div>
          <p class={css.subtitle}>
            {config.site_tagline ||
              'Workspace overview and live access controls.'}
          </p>
        </div>

        <form
          method='get'
          action='/admin/settings'
        >
          <SearchPill
            name='q'
            placeholder='Find a setting…'
            ariaLabel='Search settings'
          />
        </form>
      </header>

      <nav
        class={css.metricStrip}
        aria-label='Workspace totals'
      >
        <a
          href='/admin/users'
          class={css.metricCell}
        >
          <span class={css.metricLabel}>Members</span>
          <span class={css.metricValue}>{stats.totalUsers}</span>
          <span
            class={css.metricSub}
          >{`${stats.activeAdmins} admin${stats.activeAdmins === 1 ? '' : 's'}`}</span>
        </a>
        <a
          href='/admin/invites'
          class={css.metricCell}
        >
          <span class={css.metricLabel}>Open invites</span>
          <span class={css.metricValue}>{stats.openInvites}</span>
          <span
            class={css.metricSub}
          >{`${stats.totalInvites} total`}</span>
        </a>
        <a
          href='/admin/sessions'
          class={css.metricCell}
        >
          <span class={css.metricLabel}>Active sessions</span>
          <span class={css.metricValue}>{stats.activeSessions}</span>
          <span class={css.metricSub}>
            {stats.expiredSessions > 0
              ? `${stats.expiredSessions} expired`
              : 'signed in now'}
          </span>
        </a>
        <a
          href='/admin/audit'
          class={css.metricCell}
        >
          <span class={css.metricLabel}>Activity</span>
          <span class={css.metricValue}>{stats.totalEvents}</span>
          <span class={css.metricSub}>logged events</span>
        </a>
      </nav>

      {attentionItems.length > 0 ? (
        <section
          class={css.attentionStack}
          aria-label='Needs attention'
        >
          {attentionItems.map((item) => (
            <div class={css.attentionRow}>
              <span
                class={css.dot}
                data-tone='warn'
              />
              <div class={css.attentionCopy}>
                <span class={css.attentionTitle}>{item.title}</span>
                <span class={css.attentionSub}>{item.sub}</span>
              </div>
              {item.purgeForm ? (
                <Form action={purgeExpiredSessionsAction}>
                  <Button
                    type='submit'
                    ghost
                    sm
                  >
                    Clear
                  </Button>
                </Form>
              ) : (
                <Button
                  ghost
                  sm
                  href={item.actionHref}
                >
                  {item.actionLabel}
                </Button>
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
              <a
                href='/admin/audit'
                class={css.sectionLink}
              >
                View all
              </a>
            </div>
            {recentActivity.length === 0 ? (
              <div class={css.emptyLine}>
                No activity recorded yet.
              </div>
            ) : (
              <div class={css.feed}>
                {recentActivity.map((entry) => (
                  <div class={css.feedRow}>
                    <span
                      class={css.feedDot}
                      data-category={entry.category}
                    />
                    <div class={css.feedBody}>
                      <span class={css.feedSummary}>
                        {entry.summary}
                      </span>
                      <span class={css.feedMeta}>
                        {entry.actor_name}
                      </span>
                    </div>
                    <span class={css.feedTime}>
                      {formatRelativeTime(entry.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {toggleControls.length > 0 ? (
            <section class={css.section}>
              <div class={css.sectionHead}>
                <h2 class={css.sectionTitle}>Quick controls</h2>
                <a
                  href='/admin/settings'
                  class={css.sectionLink}
                >
                  All settings
                </a>
              </div>
              <div class={css.controlList}>
                {toggleControls.map((ctrl) => (
                  <div
                    class={css.controlRow}
                    data-setting-row=''
                  >
                    <div class={css.controlCopy}>
                      <div class={css.controlLabelRow}>
                        <label
                          for={`ov-${ctrl.key}`}
                          class={css.controlLabel}
                        >
                          {ctrl.label}
                        </label>
                        <span
                          class={css.controlState}
                          aria-hidden='true'
                        />
                      </div>
                      <span
                        class={css.controlError}
                        data-setting-error=''
                        hidden
                      />
                    </div>
                    <Switch
                      id={`ov-${ctrl.key}`}
                      checked={ctrl.value === 'true'}
                      ariaLabel={ctrl.label}
                      data-setting-key={ctrl.key}
                      data-save-url={saveUrl}
                      onchange={sharedBrowser.saveSettingControl}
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
              <a
                href='/admin/settings/access'
                class={css.sectionLink}
              >
                Configure
              </a>
            </div>
            <div class={css.ledger}>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Sign-ups</span>
                <span class={css.ledgerVal}>{regState.short}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Default role</span>
                <span class={css.ledgerVal}>
                  {config.default_role}
                </span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Password min</span>
                <span
                  class={css.ledgerVal}
                >{`${config.min_password_length} chars`}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Session lifetime</span>
                <span
                  class={css.ledgerVal}
                >{`${config.session_ttl_days} days`}</span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Max sessions</span>
                <span class={css.ledgerVal}>
                  {config.max_sessions_per_user}
                </span>
              </div>
              <div class={css.ledgerRow}>
                <span class={css.ledgerKey}>Timezone</span>
                <span class={css.ledgerVal}>
                  {config.default_timezone}
                </span>
              </div>
            </div>
          </section>

          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Administrators</h2>
              <a
                href='/admin/users?status=admins'
                class={css.sectionLink}
              >
                Manage
              </a>
            </div>
            <div class={css.roster}>
              {admins.map((member) => (
                <a
                  href={`/admin/users?member=${encodeURIComponent(member.id)}`}
                  class={css.rosterRow}
                >
                  <Avatar
                    src={member.avatar}
                    alt={member.name}
                    sm
                  />
                  <div class={css.rosterMeta}>
                    <span class={css.rosterName}>{member.name}</span>
                    <span class={css.rosterHandle}>
                      {member.handle}
                    </span>
                  </div>
                  <span
                    class={css.dot}
                    data-tone={
                      member.status === 'active' ? 'done' : 'warn'
                    }
                  />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  )
}
