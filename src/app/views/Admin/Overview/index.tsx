import { count, getOrm, idStr } from '#db'
import { getContext, setCsrfCookie } from '#context'
import { Avatar, Button, Form, SearchPill, Switch } from '#sense'
import { Icon } from '#ui'
import { toMs } from '../../../lib/format.ts'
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

async function getOverviewData() {
  const db = await getOrm()
  const [
    [users, sessions, invites, auditRows, auditTotalRows],
    workspace,
    allSettings
  ] = await Promise.all([
    db.batch(
      db.select('user').return((u) => ({
        id: u.id,
        name: u.name,
        handle: u.handle,
        role: u.role,
        avatar: u.avatar,
        status: u.status,
        is_admin: u.is_admin,
        last_seen_at: u.last_seen_at
      })),
      db.select('auth_session').return((s) => ({
        revoked_at: s.revoked_at,
        expires_at: s.expires_at
      })),
      db.select('admin_invite').return((i) => ({
        revoked_at: i.revoked_at,
        expires_at: i.expires_at,
        uses: i.uses,
        max_uses: i.max_uses
      })),
      db
        .select('admin_audit_log')
        .orderBy((a) => a.created_at, 'DESC')
        .limit(6)
        .return((a) => ({
          id: a.id,
          actor: a.actor,
          actor_name: a.actor_name,
          actor_handle: a.actor_handle,
          action: a.action,
          category: a.category,
          target_type: a.target_type,
          target_id: a.target_id,
          target_label: a.target_label,
          summary: a.summary,
          metadata: a.metadata,
          created_at: a.created_at
        })),
      db.select('admin_audit_log').groupAll().return((a) => ({ total: count(a.id) }))
    ),
    getWorkspaceConfig(),
    listSettingRecords()
  ])

  const nowMs = Date.now()
  let activeUsers = 0
  let activeAdmins = 0
  let suspendedUsers = 0
  for (const u of users) {
    if (u.status === 'active') activeUsers += 1
    if (u.is_admin && u.status === 'active') activeAdmins += 1
    if (u.status === 'suspended') suspendedUsers += 1
  }

  let activeSessions = 0
  let expiredSessions = 0
  for (const s of sessions) {
    const expired = toMs(s.revoked_at) > 0 || toMs(s.expires_at) <= nowMs
    if (expired) expiredSessions += 1
    else activeSessions += 1
  }

  let openInvites = 0
  for (const i of invites) {
    const expMs = toMs(i.expires_at)
    const open =
      toMs(i.revoked_at) === 0 &&
      i.uses < i.max_uses &&
      (expMs === 0 || expMs > nowMs)
    if (open) openInvites += 1
  }

  const admins = users
    .filter((u) => u.is_admin)
    .sort((a, b) => a.status.localeCompare(b.status) || a.name.localeCompare(b.name))
    .map((u) => {
      const seenMs = toMs(u.last_seen_at)
      return {
        id: idStr(u.id),
        name: u.name,
        handle: u.handle,
        role: u.role,
        avatar: u.avatar,
        status: u.status,
        last_seen_at: seenMs > 0 ? new Date(seenMs).toISOString() : null
      }
    })

  const recentActivity: AuditEntry[] = auditRows.map((a) => {
    const ms = toMs(a.created_at)
    return {
      ...a,
      id: idStr(a.id),
      actor: a.actor ? idStr(a.actor) : null,
      metadata: (a.metadata ?? {}) as Record<string, unknown>,
      created_at: ms > 0 ? new Date(ms).toISOString() : ''
    }
  })

  const toggleControls: SettingRecord[] = allSettings.filter(
    (setting) => setting.input_type === 'toggle'
  )

  return {
    stats: {
      totalUsers: users.length,
      activeUsers,
      activeAdmins,
      suspendedUsers,
      activeSessions,
      expiredSessions,
      openInvites,
      totalInvites: invites.length,
      totalEvents: Number(auditTotalRows[0]?.total ?? 0)
    },
    admins,
    recentActivity,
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
