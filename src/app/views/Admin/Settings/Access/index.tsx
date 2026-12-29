import { Form } from '#ui'
import { AdminGate, AdminLayout, resolveAdminGate } from '../../layout.tsx'
import { loadAdminSettings } from '../../settings.ts'
import { ROLE_OPTIONS } from '../../types.ts'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsSaveBar, SettingsTabs, SettingToggle } from '../shared.tsx'
import * as css from '../../style.css'

export const route = '/admin/settings/access'

export default async function AdminSettingsAccessView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { settings, lastUpdatedAt } = await loadAdminSettings()

  return (
    <AdminLayout
      title='Settings'
      subtitle='Access'
      activePath='/admin/settings/access'
      admin={admin}
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Access & registration</h1>
          <p class={css.pageSubtitle}>
            Control who can create accounts, invite-only onboarding, password requirements, and session limits.
          </p>
        </div>
      </div>

      <SettingsTabs active='access' />

      <Form action={saveSettingsAction} class={css.card}>
        <input type='hidden' name='section' value='access' />

        <SettingRow
          title='Allow new registrations'
          description='Turn off to pause all self-service sign-ups immediately.'
          htmlFor='set-allow-reg'
        >
          <SettingToggle
            id='set-allow-reg'
            name='allow_registration'
            checked={settings.allow_registration !== 'false'}
            label='Accept new local accounts'
          />
        </SettingRow>

        <SettingRow
          title='Require invite code'
          description='Enforce invite-only registration using active codes from the Invites view.'
          htmlFor='set-req-invite'
        >
          <SettingToggle
            id='set-req-invite'
            name='require_invite_code'
            checked={settings.require_invite_code === 'true'}
            label='Require valid invite on sign-up'
          />
        </SettingRow>

        <SettingRow
          title='Default member role'
          description='Assigned automatically to new accounts without a role-specific invite.'
          htmlFor='set-default-role'
        >
          <select id='set-default-role' name='default_role' class={css.select}>
            {ROLE_OPTIONS.map((role) => (
              <option value={role} selected={settings.default_role === role}>{role}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow
          title='Minimum password length'
          description='Enforced during registration and password changes (6–64 characters).'
          htmlFor='set-min-pw'
        >
          <input
            id='set-min-pw'
            name='min_password_length'
            type='number'
            min={6}
            max={64}
            value={settings.min_password_length}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Session lifetime (days)'
          description='Duration before signed-in sessions expire (1–365 days).'
          htmlFor='set-sess-ttl'
        >
          <input
            id='set-sess-ttl'
            name='session_ttl_days'
            type='number'
            min={1}
            max={365}
            value={settings.session_ttl_days}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Max sessions per member'
          description='Upper target for simultaneous active devices per account.'
          htmlFor='set-max-sess'
        >
          <input
            id='set-max-sess'
            name='max_sessions_per_user'
            type='number'
            min={1}
            max={100}
            value={settings.max_sessions_per_user}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Allow handle changes'
          description='Permit members to rename their @handle from account settings.'
          htmlFor='set-handles'
        >
          <SettingToggle
            id='set-handles'
            name='allow_handle_changes'
            checked={settings.allow_handle_changes !== 'false'}
            label='Members may update their handle'
          />
        </SettingRow>

        <SettingsSaveBar lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
