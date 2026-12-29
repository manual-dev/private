import { Form } from '#ui'
import { getWorkspaceConfig } from '../../../../lib/workspace.ts'
import { resolveAdminGate } from '../../shared/auth.ts'
import { AdminGate, AdminLayout } from '../../shared/layout.tsx'
import * as base from '../../shared/layout.css'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsFooter, SettingToggle } from '../parts.tsx'
import * as css from '../style.css'

export const route = '/admin/settings/policies'

export default async function AdminSettingsPoliciesView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { config, lastUpdatedAt } = await getWorkspaceConfig()

  return (
    <AdminLayout
      title='Policies & Media'
      parent={{ label: 'Settings', href: '/admin/settings' }}
      activePath='/admin/settings/policies'
      admin={admin}
    >
      <Form action={saveSettingsAction} class={css.form}>
        <input type='hidden' name='section' value='policies' />

        <SettingRow
          title='Terms URL'
          description='Shown on sign-in and sign-up when filled in. Accepts https://, http://, or /.'
          htmlFor='set-terms'
        >
          <input
            id='set-terms'
            name='terms_url'
            type='text'
            value={config.terms_url}
            placeholder='/terms or https://…'
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Privacy policy URL'
          description='Shown on sign-in and sign-up when filled in.'
          htmlFor='set-privacy'
        >
          <input
            id='set-privacy'
            name='privacy_url'
            type='text'
            value={config.privacy_url}
            placeholder='/privacy or https://…'
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Code of conduct URL'
          description='Community guidelines linked during sign-in and onboarding.'
          htmlFor='set-conduct'
        >
          <input
            id='set-conduct'
            name='code_of_conduct_url'
            type='text'
            value={config.code_of_conduct_url}
            placeholder='/conduct or https://…'
            class={base.input}
          />
        </SettingRow>

        <SettingRow
          title='Custom avatar uploads'
          description='Allow members to upload a custom profile avatar from Account settings.'
          htmlFor='set-avatars'
        >
          <SettingToggle
            id='set-avatars'
            name='allow_custom_avatars'
            checked={config.allow_custom_avatars}
            label='Allow avatar uploads'
          />
        </SettingRow>

        <SettingRow
          title='Profile banner uploads'
          description='Allow members to upload a custom banner image from Account settings.'
          htmlFor='set-banners'
        >
          <SettingToggle
            id='set-banners'
            name='allow_profile_banners'
            checked={config.allow_profile_banners}
            label='Allow banner uploads'
          />
        </SettingRow>

        <SettingsFooter lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
