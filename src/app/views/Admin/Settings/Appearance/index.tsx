import { Form } from '#ui'
import { AdminGate, AdminLayout, resolveAdminGate } from '../../layout.tsx'
import { DENSITY_OPTIONS, loadAdminSettings, THEME_MODE_OPTIONS } from '../../settings.ts'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsSaveBar, SettingsTabs, SettingToggle } from '../shared.tsx'
import * as css from '../../style.css'

export const route = '/admin/settings/appearance'

export default async function AdminSettingsAppearanceView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { settings, lastUpdatedAt } = await loadAdminSettings()

  return (
    <AdminLayout
      title='Settings'
      subtitle='Appearance'
      activePath='/admin/settings/appearance'
      admin={admin}
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Appearance & directory defaults</h1>
          <p class={css.pageSubtitle}>
            Set default interface preferences, profile media permissions, and directory visibility.
          </p>
        </div>
      </div>

      <SettingsTabs active='appearance' />

      <Form action={saveSettingsAction} class={css.card}>
        <input type='hidden' name='section' value='appearance' />

        <SettingRow
          title='Default color mode'
          description='Initial color preference offered to first-time visitors.'
          htmlFor='set-theme-mode'
        >
          <select id='set-theme-mode' name='default_theme_mode' class={css.select}>
            {THEME_MODE_OPTIONS.map((mode) => (
              <option value={mode} selected={settings.default_theme_mode === mode}>
                {mode[0]!.toUpperCase() + mode.slice(1)}
              </option>
            ))}
          </select>
        </SettingRow>

        <SettingRow
          title='Layout density'
          description='Baseline spacing rhythm across workspace lists and inspectors.'
          htmlFor='set-density'
        >
          <select id='set-density' name='default_density' class={css.select}>
            {DENSITY_OPTIONS.map((density) => (
              <option value={density} selected={settings.default_density === density}>
                {density[0]!.toUpperCase() + density.slice(1)}
              </option>
            ))}
          </select>
        </SettingRow>

        <SettingRow
          title='Public member directory'
          description='Show opted-in member profiles to signed-out visitors.'
          htmlFor='set-public-dir'
        >
          <SettingToggle
            id='set-public-dir'
            name='show_public_directory'
            checked={settings.show_public_directory !== 'false'}
            label='Directory visible publicly'
          />
        </SettingRow>

        <SettingRow
          title='Custom avatars'
          description='Allow members to upload personal avatar images.'
          htmlFor='set-avatars'
        >
          <SettingToggle
            id='set-avatars'
            name='allow_custom_avatars'
            checked={settings.allow_custom_avatars !== 'false'}
            label='Enable avatar uploads'
          />
        </SettingRow>

        <SettingRow
          title='Profile banners'
          description='Allow members to upload custom banner images on their profile.'
          htmlFor='set-banners'
        >
          <SettingToggle
            id='set-banners'
            name='allow_profile_banners'
            checked={settings.allow_profile_banners !== 'false'}
            label='Enable banner uploads'
          />
        </SettingRow>

        <SettingsSaveBar lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
