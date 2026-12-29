import { Form } from '#ui'
import { AdminGate, AdminLayout, resolveAdminGate } from '../layout.tsx'
import { loadAdminSettings } from '../settings.ts'
import { TIMEZONE_OPTIONS } from '../types.ts'
import { saveSettingsAction } from './api.ts'
import { SettingRow, SettingsSaveBar, SettingsTabs, SettingToggle } from './shared.tsx'
import * as css from '../style.css'

export const route = '/admin/settings'

export default async function AdminSettingsGeneralView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { settings, lastUpdatedAt } = await loadAdminSettings()

  return (
    <AdminLayout
      title='Settings'
      subtitle='General'
      activePath='/admin/settings'
      admin={admin}
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>General settings</h1>
          <p class={css.pageSubtitle}>
            Configure workspace identity, contact details, default timezone, and maintenance status.
          </p>
        </div>
      </div>

      <SettingsTabs active='general' />

      <Form action={saveSettingsAction} class={css.card}>
        <input type='hidden' name='section' value='general' />

        <SettingRow
          title='Workspace name'
          description='Displayed across titles, onboarding flows, and outbound summaries.'
          htmlFor='set-site-name'
        >
          <input
            id='set-site-name'
            name='site_name'
            type='text'
            required
            value={settings.site_name}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Tagline'
          description='A concise one-line summary of the community.'
          htmlFor='set-site-tagline'
        >
          <input
            id='set-site-tagline'
            name='site_tagline'
            type='text'
            value={settings.site_tagline}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Description'
          description='Longer overview shown on public metadata and welcome screens.'
          htmlFor='set-site-desc'
        >
          <textarea
            id='set-site-desc'
            name='site_description'
            class={css.textarea}
          >{settings.site_description}</textarea>
        </SettingRow>

        <SettingRow
          title='Canonical URL'
          description='Optional full origin (https://…) used when generating external links.'
          htmlFor='set-site-url'
        >
          <input
            id='set-site-url'
            name='site_url'
            type='url'
            value={settings.site_url}
            placeholder='https://community.example.com'
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Support email'
          description='Address members can reach for account or access help.'
          htmlFor='set-support-email'
        >
          <input
            id='set-support-email'
            name='support_email'
            type='email'
            value={settings.support_email}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Default timezone'
          description='Used for schedules, audit summaries, and digest timing.'
          htmlFor='set-tz'
        >
          <select id='set-tz' name='default_timezone' class={css.select}>
            {TIMEZONE_OPTIONS.map((tz) => (
              <option value={tz} selected={settings.default_timezone === tz}>{tz}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow
          title='Maintenance mode'
          description='Flag the workspace as undergoing scheduled maintenance.'
          htmlFor='set-maint-mode'
        >
          <SettingToggle
            id='set-maint-mode'
            name='maintenance_mode'
            checked={settings.maintenance_mode === 'true'}
            label='Enable maintenance notice'
          />
        </SettingRow>

        <SettingRow
          title='Maintenance message'
          description='Shown to members while maintenance mode is active.'
          htmlFor='set-maint-msg'
        >
          <input
            id='set-maint-msg'
            name='maintenance_message'
            type='text'
            value={settings.maintenance_message}
            class={css.input}
          />
        </SettingRow>

        <SettingsSaveBar lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
