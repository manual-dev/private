import { Form } from '#ui'
import { AdminGate, AdminLayout, resolveAdminGate } from '../../layout.tsx'
import { loadAdminSettings, MIME_GROUP_OPTIONS } from '../../settings.ts'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsSaveBar, SettingsTabs, SettingToggle } from '../shared.tsx'
import * as css from '../../style.css'

export const route = '/admin/settings/storage'

export default async function AdminSettingsStorageView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { settings, lastUpdatedAt } = await loadAdminSettings()
  const activeGroups = new Set(
    settings.allowed_mime_groups.split(',').map((g) => g.trim()).filter(Boolean)
  )

  return (
    <AdminLayout
      title='Settings'
      subtitle='Storage'
      activePath='/admin/settings/storage'
      admin={admin}
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Storage & uploads</h1>
          <p class={css.pageSubtitle}>
            Define upload size limits, allowed file categories, image optimization, and quota thresholds.
          </p>
        </div>
      </div>

      <SettingsTabs active='storage' />

      <Form action={saveSettingsAction} class={css.card}>
        <input type='hidden' name='section' value='storage' />

        <SettingRow
          title='Max upload size (MB)'
          description='Maximum individual file size permitted on upload (1–500 MB).'
          htmlFor='set-max-mb'
        >
          <input
            id='set-max-mb'
            name='max_upload_mb'
            type='number'
            min={1}
            max={500}
            value={settings.max_upload_mb}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Allowed file groups'
          description='Choose which broad media types members can attach.'
        >
          <div class={css.checkboxGrid}>
            {MIME_GROUP_OPTIONS.map((group) => (
              <SettingToggle
                id={`set-mime-${group}`}
                name={`mime_${group}`}
                checked={activeGroups.has(group)}
                label={group[0]!.toUpperCase() + group.slice(1)}
              />
            ))}
          </div>
        </SettingRow>

        <SettingRow
          title='Auto-optimize images'
          description='Serve resized and compressed derivatives via the built-in image proxy.'
          htmlFor='set-opt-img'
        >
          <SettingToggle
            id='set-opt-img'
            name='auto_optimize_images'
            checked={settings.auto_optimize_images !== 'false'}
            label='Optimize uploaded images'
          />
        </SettingRow>

        <SettingRow
          title='Storage quota (GB)'
          description='Target capacity used to render utilization meters on the Storage page.'
          htmlFor='set-quota-gb'
        >
          <input
            id='set-quota-gb'
            name='storage_quota_gb'
            type='number'
            min={1}
            max={10000}
            value={settings.storage_quota_gb}
            class={css.input}
          />
        </SettingRow>

        <SettingsSaveBar lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
