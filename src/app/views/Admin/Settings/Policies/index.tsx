import { Form } from '#ui'
import { AdminGate, AdminLayout, resolveAdminGate } from '../../layout.tsx'
import { loadAdminSettings } from '../../settings.ts'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsSaveBar, SettingsTabs, SettingToggle } from '../shared.tsx'
import * as css from '../../style.css'

export const route = '/admin/settings/policies'

export default async function AdminSettingsPoliciesView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { settings, lastUpdatedAt } = await loadAdminSettings()

  return (
    <AdminLayout
      title='Settings'
      subtitle='Policies'
      activePath='/admin/settings/policies'
      admin={admin}
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Policies & retention</h1>
          <p class={css.pageSubtitle}>
            Maintain legal links, community guidelines, audit retention horizons, and acknowledgement rules.
          </p>
        </div>
      </div>

      <SettingsTabs active='policies' />

      <Form action={saveSettingsAction} class={css.card}>
        <input type='hidden' name='section' value='policies' />

        <SettingRow
          title='Terms of service URL'
          description='Accepts https://, http://, or a relative / path.'
          htmlFor='set-terms'
        >
          <input
            id='set-terms'
            name='terms_url'
            type='text'
            value={settings.terms_url}
            placeholder='/terms or https://...'
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Privacy policy URL'
          description='Link to your data handling and privacy notice.'
          htmlFor='set-privacy'
        >
          <input
            id='set-privacy'
            name='privacy_url'
            type='text'
            value={settings.privacy_url}
            placeholder='/privacy or https://...'
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Code of conduct URL'
          description='Community standards shown to new members during onboarding.'
          htmlFor='set-conduct'
        >
          <input
            id='set-conduct'
            name='code_of_conduct_url'
            type='text'
            value={settings.code_of_conduct_url}
            placeholder='/conduct or https://...'
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Log retention (days)'
          description='Target retention window for audit entries and expired sessions (7–3650 days).'
          htmlFor='set-retention'
        >
          <input
            id='set-retention'
            name='data_retention_days'
            type='number'
            min={7}
            max={3650}
            value={settings.data_retention_days}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Require policy acknowledgement'
          description='Prompt members to acknowledge updated terms before joining.'
          htmlFor='set-ack'
        >
          <SettingToggle
            id='set-ack'
            name='require_policy_ack'
            checked={settings.require_policy_ack === 'true'}
            label='Require acknowledgement on sign-up'
          />
        </SettingRow>

        <SettingsSaveBar lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
