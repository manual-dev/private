import { Form } from '#ui'
import { getWorkspaceConfig } from '../../../../lib/workspace.ts'
import { ROLE_OPTIONS } from '../../shared/audit.ts'
import { resolveAdminGate } from '../../shared/auth.ts'
import { AdminGate, AdminLayout } from '../../shared/layout.tsx'
import * as base from '../../shared/layout.css'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsFooter, SettingToggle } from '../parts.tsx'
import * as css from '../style.css'

export const route = '/admin/settings/access'

export default async function AdminSettingsAccessView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { config, lastUpdatedAt } = await getWorkspaceConfig()

  return (
    <AdminLayout
      title='Access'
      parent={{ label: 'Settings', href: '/admin/settings' }}
      activePath='/admin/settings/access'
      admin={admin}
    >
      <Form action={saveSettingsAction} class={css.form}>
        <input type='hidden' name='section' value='access' />

        <SettingRow
          title='Open registration'
          description='Allow visitors to create new local accounts from the sign-up page.'
          htmlFor='set-allow-reg'
        >
          <SettingToggle
            id='set-allow-reg'
            name='allow_registration'
            checked={config.allow_registration}
            label='Allow new sign-ups'
          />
        </SettingRow>

        <SettingRow
          title='Require invite code'
          description='When enabled, new members must enter an active invite code to join.'
          htmlFor='set-req-invite'
        >
          <SettingToggle
            id='set-req-invite'
            name='require_invite_code'
            checked={config.require_invite_code}
            label='Invite-only registration'
          />
        </SettingRow>

        <SettingRow
          title='Default member role'
          description='Role assigned when someone joins without a role-specific invite.'
          htmlFor='set-default-role'
        >
          <select id='set-default-role' name='default_role' class={base.select}>
            {ROLE_OPTIONS.map((role) => (
              <option value={role} selected={config.default_role === role}>{role}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow
          title='Minimum password length'
          description='Enforced on sign-up, password changes, and admin password resets (6–64).'
          htmlFor='set-min-pw'
        >
          <input
            id='set-min-pw'
            name='min_password_length'
            type='number'
            min={6}
            max={64}
            value={String(config.min_password_length)}
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Session lifetime (days)'
          description='How long new sign-ins remain valid before expiring (1–365).'
          htmlFor='set-sess-ttl'
        >
          <input
            id='set-sess-ttl'
            name='session_ttl_days'
            type='number'
            min={1}
            max={365}
            value={String(config.session_ttl_days)}
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Max sessions per member'
          description='Oldest sessions are automatically signed out once a member exceeds this cap.'
          htmlFor='set-max-sess'
        >
          <input
            id='set-max-sess'
            name='max_sessions_per_user'
            type='number'
            min={1}
            max={100}
            value={String(config.max_sessions_per_user)}
            class={base.input}
          />
        </SettingRow>

        <SettingsFooter lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
