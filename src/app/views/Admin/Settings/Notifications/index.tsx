import { Form } from '#ui'
import { AdminGate, AdminLayout, resolveAdminGate } from '../../layout.tsx'
import { DIGEST_CADENCE_OPTIONS, loadAdminSettings } from '../../settings.ts'
import { saveSettingsAction } from '../api.ts'
import { SettingRow, SettingsSaveBar, SettingsTabs, SettingToggle } from '../shared.tsx'
import * as css from '../../style.css'

export const route = '/admin/settings/notifications'

export default async function AdminSettingsNotificationsView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const { settings, lastUpdatedAt } = await loadAdminSettings()

  return (
    <AdminLayout
      title='Settings'
      subtitle='Notifications'
      activePath='/admin/settings/notifications'
      admin={admin}
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Notifications & digests</h1>
          <p class={css.pageSubtitle}>
            Manage outbound sender defaults, digest schedule, quiet hours, and admin alert preferences.
          </p>
        </div>
      </div>

      <SettingsTabs active='notifications' />

      <Form action={saveSettingsAction} class={css.card}>
        <input type='hidden' name='section' value='notifications' />

        <SettingRow
          title='Summary digests'
          description='Prepare periodic activity digests for members who opt in.'
          htmlFor='set-digest'
        >
          <SettingToggle
            id='set-digest'
            name='digest_enabled'
            checked={settings.digest_enabled !== 'false'}
            label='Enable scheduled digests'
          />
        </SettingRow>

        <SettingRow
          title='Digest cadence'
          description='Default delivery interval for workspace summaries.'
          htmlFor='set-cadence'
        >
          <select id='set-cadence' name='digest_cadence' class={css.select}>
            {DIGEST_CADENCE_OPTIONS.map((cadence) => (
              <option value={cadence} selected={settings.digest_cadence === cadence}>
                {cadence[0]!.toUpperCase() + cadence.slice(1)}
              </option>
            ))}
          </select>
        </SettingRow>

        <SettingRow
          title='New member alerts'
          description='Notify administrators whenever a new account joins.'
          htmlFor='set-notify-new'
        >
          <SettingToggle
            id='set-notify-new'
            name='notify_new_members'
            checked={settings.notify_new_members !== 'false'}
            label='Alert on new sign-ups'
          />
        </SettingRow>

        <SettingRow
          title='Flagged item alerts'
          description='Notify administrators when content or accounts require review.'
          htmlFor='set-notify-flag'
        >
          <SettingToggle
            id='set-notify-flag'
            name='notify_flagged_items'
            checked={settings.notify_flagged_items !== 'false'}
            label='Alert on flagged items'
          />
        </SettingRow>

        <SettingRow
          title='Sender name'
          description='Display name attached to automated workspace messages.'
          htmlFor='set-sender-name'
        >
          <input
            id='set-sender-name'
            name='sender_name'
            type='text'
            value={settings.sender_name}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Sender email'
          description='From address configured for outbound notifications.'
          htmlFor='set-sender-email'
        >
          <input
            id='set-sender-email'
            name='sender_email'
            type='email'
            value={settings.sender_email}
            class={css.input}
          />
        </SettingRow>

        <SettingRow
          title='Quiet hours'
          description='Suppress non-urgent notifications between these local times (24h).'
        >
          <div class={css.fieldGrid}>
            <div class={css.field}>
              <label class={css.hint} htmlFor='set-quiet-start'>Start</label>
              <input
                id='set-quiet-start'
                name='quiet_hours_start'
                type='time'
                value={settings.quiet_hours_start}
                class={css.input}
              />
            </div>
            <div class={css.field}>
              <label class={css.hint} htmlFor='set-quiet-end'>End</label>
              <input
                id='set-quiet-end'
                name='quiet_hours_end'
                type='time'
                value={settings.quiet_hours_end}
                class={css.input}
              />
            </div>
          </div>
        </SettingRow>

        <SettingsSaveBar lastUpdatedAt={lastUpdatedAt} />
      </Form>
    </AdminLayout>
  )
}
