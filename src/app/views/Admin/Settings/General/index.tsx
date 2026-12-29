import { sql } from '#database'
import { Form } from '#ui'
import { getWorkspaceConfig } from '../../../../lib/workspace.ts'
import { TIMEZONE_OPTIONS } from '../../shared/audit.ts'
import { resolveAdminGate } from '../../shared/auth.ts'
import * as browser from '../../shared/browser.ts'
import { AdminGate, AdminLayout } from '../../shared/layout.tsx'
import * as base from '../../shared/layout.css'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsFooter, SettingToggle } from '../parts.tsx'
import * as css from '../style.css'

export const route = '/admin/settings'

async function buildWorkspaceExportJson(): Promise<string> {
  const [[users], [invites], [settings], [activity]] = await Promise.all([
    sql`
      SELECT id, email, name, handle, role, location, tz, joined, verified, is_admin, status, created_at
      FROM users
      ORDER BY created_at ASC
    `,
    sql`
      SELECT id, code, email, role, max_uses, uses, note, created_at, expires_at, revoked_at
      FROM admin_invites
      ORDER BY created_at DESC
    `,
    sql`SELECT key, value, updated_at FROM admin_settings ORDER BY key ASC`,
    sql`
      SELECT actor_name, actor_handle, action, category, target_label, summary, created_at
      FROM admin_audit_logs
      ORDER BY created_at DESC
      LIMIT 500
    `
  ])

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      users: users ?? [],
      invites: invites ?? [],
      settings: settings ?? [],
      activity: activity ?? []
    },
    null,
    2
  )
}

export default async function AdminSettingsGeneralView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const [{ config, lastUpdatedAt }, exportJson] = await Promise.all([
    getWorkspaceConfig(),
    buildWorkspaceExportJson()
  ])

  return (
    <AdminLayout
      title='General'
      parent={{ label: 'Settings', href: '/admin/settings' }}
      activePath='/admin/settings'
      admin={admin}
    >
      <Form action={saveSettingsAction} class={css.form}>
        <input type='hidden' name='section' value='general' />

        <SettingRow
          title='Workspace name'
          description='Shown in page titles, sign-in screens, and the admin sidebar.'
          htmlFor='set-site-name'
        >
          <input
            id='set-site-name'
            name='site_name'
            type='text'
            required
            value={config.site_name}
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Tagline'
          description='Short line displayed on the sign-in screen.'
          htmlFor='set-site-tagline'
        >
          <input
            id='set-site-tagline'
            name='site_tagline'
            type='text'
            value={config.site_tagline}
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Welcome description'
          description='Shown to new visitors on the registration screen.'
          htmlFor='set-site-desc'
        >
          <textarea
            id='set-site-desc'
            name='site_description'
            class={base.textarea}
          >{config.site_description}</textarea>
        </SettingRow>

        <SettingRow
          title='Support email'
          description='Linked on sign-in and sign-up screens for member help.'
          htmlFor='set-support-email'
        >
          <input
            id='set-support-email'
            name='support_email'
            type='email'
            value={config.support_email}
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Default timezone'
          description='Applied automatically to newly registered member accounts.'
          htmlFor='set-tz'
        >
          <select id='set-tz' name='default_timezone' class={base.select}>
            {TIMEZONE_OPTIONS.map((tz) => (
              <option value={tz} selected={config.default_timezone === tz}>{tz}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow
          title='Maintenance mode'
          description='Displays a notice on sign-in and pauses new account sign-ups.'
          htmlFor='set-maint-mode'
        >
          <SettingToggle
            id='set-maint-mode'
            name='maintenance_mode'
            checked={config.maintenance_mode}
            label='Turn on maintenance mode'
          />
        </SettingRow>

        <SettingRow
          title='Maintenance message'
          description='Displayed while maintenance mode is turned on.'
          htmlFor='set-maint-msg'
        >
          <input
            id='set-maint-msg'
            name='maintenance_message'
            type='text'
            value={config.maintenance_message}
            class={base.input}
          />
        </SettingRow>

        <SettingsFooter lastUpdatedAt={lastUpdatedAt} />
      </Form>

      <div class={css.exportRow}>
        <div class={css.copy}>
          <span class={css.title}>Export workspace data</span>
          <span class={css.desc}>
            Download members, invites, settings, and activity log as JSON. Passwords and session tokens are never included.
          </span>
        </div>
        <button
          type='button'
          class={base.ghostBtn}
          data-payload-id='workspace-export-json'
          data-filename={`workspace-export-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={browser.downloadPayload}
        >
          Download JSON
        </button>
      </div>

      <pre id='workspace-export-json' hidden>{exportJson}</pre>
    </AdminLayout>
  )
}
