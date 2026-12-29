import { sql, transaction } from '#database'
import { isSafeUrl, ROLE_OPTIONS, TIMEZONE_OPTIONS } from './types.ts'

import type { SettingsSectionKey } from './types.ts'

export interface AdminSettings {
  // General
  site_name: string
  site_tagline: string
  site_description: string
  site_url: string
  support_email: string
  default_timezone: string
  maintenance_mode: string
  maintenance_message: string
  // Access
  allow_registration: string
  require_invite_code: string
  default_role: string
  min_password_length: string
  session_ttl_days: string
  max_sessions_per_user: string
  allow_handle_changes: string
  // Appearance
  default_theme_mode: string
  default_density: string
  show_public_directory: string
  allow_custom_avatars: string
  allow_profile_banners: string
  // Notifications
  digest_enabled: string
  digest_cadence: string
  notify_new_members: string
  notify_flagged_items: string
  sender_name: string
  sender_email: string
  quiet_hours_start: string
  quiet_hours_end: string
  // Storage
  max_upload_mb: string
  allowed_mime_groups: string
  auto_optimize_images: string
  storage_quota_gb: string
  // Policies
  terms_url: string
  privacy_url: string
  code_of_conduct_url: string
  data_retention_days: string
  require_policy_ack: string
}

export type SettingKey = keyof AdminSettings

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  site_name: 'dforum',
  site_tagline: 'Calm software for curious communities.',
  site_description:
    'A quiet, high-signal workspace for discussions, rooms, writing, events, and shared notes.',
  site_url: '',
  support_email: 'hello@example.com',
  default_timezone: 'UTC',
  maintenance_mode: 'false',
  maintenance_message: 'Scheduled maintenance in progress. We will be back shortly.',
  allow_registration: 'true',
  require_invite_code: 'false',
  default_role: 'Member',
  min_password_length: '8',
  session_ttl_days: '30',
  max_sessions_per_user: '10',
  allow_handle_changes: 'true',
  default_theme_mode: 'dark',
  default_density: 'comfortable',
  show_public_directory: 'true',
  allow_custom_avatars: 'true',
  allow_profile_banners: 'true',
  digest_enabled: 'true',
  digest_cadence: 'weekly',
  notify_new_members: 'true',
  notify_flagged_items: 'true',
  sender_name: 'dforum Team',
  sender_email: 'noreply@example.com',
  quiet_hours_start: '22:00',
  quiet_hours_end: '08:00',
  max_upload_mb: '25',
  allowed_mime_groups: 'images,documents,audio',
  auto_optimize_images: 'true',
  storage_quota_gb: '20',
  terms_url: '',
  privacy_url: '',
  code_of_conduct_url: '',
  data_retention_days: '365',
  require_policy_ack: 'false'
}

export const SETTINGS_SECTION_KEYS: Record<SettingsSectionKey, readonly SettingKey[]> = {
  general: [
    'site_name',
    'site_tagline',
    'site_description',
    'site_url',
    'support_email',
    'default_timezone',
    'maintenance_mode',
    'maintenance_message'
  ],
  access: [
    'allow_registration',
    'require_invite_code',
    'default_role',
    'min_password_length',
    'session_ttl_days',
    'max_sessions_per_user',
    'allow_handle_changes'
  ],
  appearance: [
    'default_theme_mode',
    'default_density',
    'show_public_directory',
    'allow_custom_avatars',
    'allow_profile_banners'
  ],
  notifications: [
    'digest_enabled',
    'digest_cadence',
    'notify_new_members',
    'notify_flagged_items',
    'sender_name',
    'sender_email',
    'quiet_hours_start',
    'quiet_hours_end'
  ],
  storage: [
    'max_upload_mb',
    'allowed_mime_groups',
    'auto_optimize_images',
    'storage_quota_gb'
  ],
  policies: [
    'terms_url',
    'privacy_url',
    'code_of_conduct_url',
    'data_retention_days',
    'require_policy_ack'
  ]
}

export const MIME_GROUP_OPTIONS = ['images', 'documents', 'audio', 'video'] as const
export const THEME_MODE_OPTIONS = ['dark', 'light', 'system'] as const
export const DENSITY_OPTIONS = ['comfortable', 'compact', 'relaxed'] as const
export const DIGEST_CADENCE_OPTIONS = ['daily', 'weekly', 'monthly'] as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asToggle(value: unknown): string {
  return value === 'true' || value === 'on' || value === '1' ? 'true' : 'false'
}

function asClampedInt(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): string {
  const num = Number(asString(value))
  if (!Number.isFinite(num)) {
    return String(fallback)
  }
  return String(Math.max(min, Math.min(max, Math.round(num))))
}

function pickAllowed(
  value: unknown,
  allowed: readonly string[],
  fallback: string
): string {
  const str = asString(value)
  return allowed.includes(str) ? str : fallback
}

export interface SettingMetadata {
  key: SettingKey
  value: string
  updated_at: number
  updated_by: string | null
}

export async function loadAdminSettings(): Promise<{
  settings: AdminSettings
  lastUpdatedAt: number | null
}> {
  const settings: AdminSettings = { ...DEFAULT_ADMIN_SETTINGS }
  let lastUpdatedAt: number | null = null

  const [rows, err] = await sql<SettingMetadata>`
    SELECT key, value, updated_at, updated_by
    FROM admin_settings
  `
  if (err || !rows) {
    return { settings, lastUpdatedAt }
  }

  for (const row of rows) {
    if (row.key in settings) {
      settings[row.key as SettingKey] = row.value
    }
    if (row.updated_at && (lastUpdatedAt === null || row.updated_at > lastUpdatedAt)) {
      lastUpdatedAt = row.updated_at
    }
  }

  return { settings, lastUpdatedAt }
}

export function validateAndExtractSection(
  section: SettingsSectionKey,
  data: Record<string, unknown>,
  rawMimeGroups: string[]
): { values: Partial<AdminSettings> } | { error: string } {
  if (section === 'general') {
    const siteName = asString(data.site_name)
    if (!siteName) {
      return { error: 'Workspace name is required.' }
    }
    const siteUrl = asString(data.site_url)
    if (!isSafeUrl(siteUrl)) {
      return { error: 'Site URL must use http://, https://, or a relative / path.' }
    }
    const supportEmail = asString(data.support_email)
    if (supportEmail && !EMAIL_PATTERN.test(supportEmail)) {
      return { error: 'Support email must be a valid email address.' }
    }
    return {
      values: {
        site_name: siteName.slice(0, 80),
        site_tagline: asString(data.site_tagline).slice(0, 160),
        site_description: asString(data.site_description).slice(0, 500),
        site_url: siteUrl.slice(0, 240),
        support_email: supportEmail.slice(0, 160),
        default_timezone: pickAllowed(data.default_timezone, TIMEZONE_OPTIONS, 'UTC'),
        maintenance_mode: asToggle(data.maintenance_mode),
        maintenance_message: asString(data.maintenance_message).slice(0, 300)
      }
    }
  }

  if (section === 'access') {
    return {
      values: {
        allow_registration: asToggle(data.allow_registration),
        require_invite_code: asToggle(data.require_invite_code),
        default_role: pickAllowed(data.default_role, ROLE_OPTIONS, 'Member'),
        min_password_length: asClampedInt(data.min_password_length, 8, 6, 64),
        session_ttl_days: asClampedInt(data.session_ttl_days, 30, 1, 365),
        max_sessions_per_user: asClampedInt(data.max_sessions_per_user, 10, 1, 100),
        allow_handle_changes: asToggle(data.allow_handle_changes)
      }
    }
  }

  if (section === 'appearance') {
    return {
      values: {
        default_theme_mode: pickAllowed(data.default_theme_mode, THEME_MODE_OPTIONS, 'dark'),
        default_density: pickAllowed(data.default_density, DENSITY_OPTIONS, 'comfortable'),
        show_public_directory: asToggle(data.show_public_directory),
        allow_custom_avatars: asToggle(data.allow_custom_avatars),
        allow_profile_banners: asToggle(data.allow_profile_banners)
      }
    }
  }

  if (section === 'notifications') {
    const senderEmail = asString(data.sender_email)
    if (senderEmail && !EMAIL_PATTERN.test(senderEmail)) {
      return { error: 'Sender email must be a valid email address.' }
    }
    const quietStart = asString(data.quiet_hours_start)
    const quietEnd = asString(data.quiet_hours_end)
    return {
      values: {
        digest_enabled: asToggle(data.digest_enabled),
        digest_cadence: pickAllowed(data.digest_cadence, DIGEST_CADENCE_OPTIONS, 'weekly'),
        notify_new_members: asToggle(data.notify_new_members),
        notify_flagged_items: asToggle(data.notify_flagged_items),
        sender_name: (asString(data.sender_name) || 'dforum Team').slice(0, 80),
        sender_email: senderEmail.slice(0, 160),
        quiet_hours_start: TIME_PATTERN.test(quietStart) ? quietStart : '22:00',
        quiet_hours_end: TIME_PATTERN.test(quietEnd) ? quietEnd : '08:00'
      }
    }
  }

  if (section === 'storage') {
    const filteredGroups = rawMimeGroups.filter((g) =>
      (MIME_GROUP_OPTIONS as readonly string[]).includes(g)
    )
    const uniqueGroups = Array.from(new Set(filteredGroups))
    if (uniqueGroups.length === 0) {
      return { error: 'Select at least one allowed file type group.' }
    }
    return {
      values: {
        max_upload_mb: asClampedInt(data.max_upload_mb, 25, 1, 500),
        allowed_mime_groups: uniqueGroups.join(','),
        auto_optimize_images: asToggle(data.auto_optimize_images),
        storage_quota_gb: asClampedInt(data.storage_quota_gb, 20, 1, 10000)
      }
    }
  }

  // policies
  const termsUrl = asString(data.terms_url)
  const privacyUrl = asString(data.privacy_url)
  const conductUrl = asString(data.code_of_conduct_url)
  if (!isSafeUrl(termsUrl) || !isSafeUrl(privacyUrl) || !isSafeUrl(conductUrl)) {
    return { error: 'Policy URLs must use http://, https://, or a relative / path.' }
  }
  return {
    values: {
      terms_url: termsUrl.slice(0, 240),
      privacy_url: privacyUrl.slice(0, 240),
      code_of_conduct_url: conductUrl.slice(0, 240),
      data_retention_days: asClampedInt(data.data_retention_days, 365, 7, 3650),
      require_policy_ack: asToggle(data.require_policy_ack)
    }
  }
}

export async function saveAdminSettingsSection(
  section: SettingsSectionKey,
  values: Partial<AdminSettings>,
  actor: { id: string; name: string; handle: string }
): Promise<{ changedKeys: string[] } | { error: string }> {
  const { settings: current } = await loadAdminSettings()
  const now = Math.floor(Date.now() / 1000)
  const allowedKeys = SETTINGS_SECTION_KEYS[section]
  const changedKeys: string[] = []
  const updates: Array<[SettingKey, string]> = []

  for (const key of allowedKeys) {
    if (key in values) {
      const nextValue = String(values[key] ?? '')
      updates.push([key, nextValue])
      if (current[key] !== nextValue) {
        changedKeys.push(key)
      }
    }
  }

  const [, err] = await transaction(async () => {
    for (const [key, value] of updates) {
      await sql`
        INSERT INTO admin_settings (key, value, updated_at, updated_by)
        VALUES (${key}, ${value}, ${now}, ${actor.id})
        ON CONFLICT(key) DO UPDATE SET
          value = excluded.value,
          updated_at = excluded.updated_at,
          updated_by = excluded.updated_by
      `
    }

    if (changedKeys.length > 0) {
      const auditId = `aud-${crypto.randomUUID()}`
      const summary = `Updated ${section} settings (${changedKeys.join(', ')}).`
      const metadata = JSON.stringify({ section, changedKeys })
      await sql`
        INSERT INTO admin_audit_logs (
          id, actor_id, actor_name, actor_handle, action, category,
          target_type, target_id, target_label, summary, metadata, created_at
        ) VALUES (
          ${auditId}, ${actor.id}, ${actor.name}, ${actor.handle},
          'settings.updated', 'settings', 'settings', ${section},
          ${`Settings · ${section}`}, ${summary}, ${metadata}, ${now}
        )
      `
    }
  })

  if (err) {
    return { error: 'Could not save settings right now. Please try again.' }
  }

  return { changedKeys }
}
