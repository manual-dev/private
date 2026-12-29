import { sql, transaction } from '#database'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'
import { isSafeUrl, ROLE_OPTIONS, TIMEZONE_OPTIONS } from './audit.ts'

import type { WorkspaceConfig } from '../../../lib/workspace.ts'

export type SettingsSectionKey = 'general' | 'access' | 'policies'

export const SETTINGS_SECTIONS: ReadonlyArray<{
  key: SettingsSectionKey
  href: string
  label: string
  icon: string
}> = [
  { key: 'general', href: '/admin/settings', label: 'General', icon: 'sliders-horizontal' },
  { key: 'access', href: '/admin/settings/access', label: 'Access', icon: 'key' },
  { key: 'policies', href: '/admin/settings/policies', label: 'Policies & Media', icon: 'shield-check' }
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asBool(value: unknown): string {
  return value === 'true' || value === 'on' || value === '1' ? 'true' : 'false'
}

function asInt(value: unknown, fallback: number, min: number, max: number): string {
  const num = Number(asString(value))
  if (!Number.isFinite(num)) return String(fallback)
  return String(Math.max(min, Math.min(max, Math.round(num))))
}

function pickAllowed(value: unknown, allowed: readonly string[], fallback: string): string {
  const str = asString(value)
  return allowed.includes(str) ? str : fallback
}

export function extractSettingsSection(
  section: SettingsSectionKey,
  data: Record<string, unknown>
): { values: Record<string, string> } | { error: string } {
  if (section === 'general') {
    const siteName = asString(data.site_name)
    if (!siteName) return { error: 'Workspace name is required.' }
    const supportEmail = asString(data.support_email)
    if (supportEmail && !EMAIL_PATTERN.test(supportEmail)) {
      return { error: 'Enter a valid support email address.' }
    }
    return {
      values: {
        site_name: siteName.slice(0, 80),
        site_tagline: asString(data.site_tagline).slice(0, 160),
        site_description: asString(data.site_description).slice(0, 500),
        support_email: supportEmail.slice(0, 160),
        default_timezone: pickAllowed(data.default_timezone, TIMEZONE_OPTIONS, 'UTC'),
        maintenance_mode: asBool(data.maintenance_mode),
        maintenance_message: asString(data.maintenance_message).slice(0, 300)
      }
    }
  }

  if (section === 'access') {
    return {
      values: {
        allow_registration: asBool(data.allow_registration),
        require_invite_code: asBool(data.require_invite_code),
        default_role: pickAllowed(data.default_role, ROLE_OPTIONS, 'Member'),
        min_password_length: asInt(data.min_password_length, 8, 6, 64),
        session_ttl_days: asInt(data.session_ttl_days, 30, 1, 365),
        max_sessions_per_user: asInt(data.max_sessions_per_user, 10, 1, 100)
      }
    }
  }

  const termsUrl = asString(data.terms_url)
  const privacyUrl = asString(data.privacy_url)
  const conductUrl = asString(data.code_of_conduct_url)
  if (!isSafeUrl(termsUrl) || !isSafeUrl(privacyUrl) || !isSafeUrl(conductUrl)) {
    return { error: 'Links must start with https://, http://, or /.' }
  }
  return {
    values: {
      terms_url: termsUrl.slice(0, 240),
      privacy_url: privacyUrl.slice(0, 240),
      code_of_conduct_url: conductUrl.slice(0, 240),
      allow_custom_avatars: asBool(data.allow_custom_avatars),
      allow_profile_banners: asBool(data.allow_profile_banners)
    }
  }
}

function configValueString(config: WorkspaceConfig, key: string): string {
  const val = (config as unknown as Record<string, unknown>)[key]
  if (typeof val === 'boolean') return val ? 'true' : 'false'
  return String(val ?? '')
}

export async function saveSettingsSection(
  section: SettingsSectionKey,
  values: Record<string, string>,
  actor: { id: string; name: string; handle: string }
): Promise<{ changedKeys: string[] } | { error: string }> {
  const { config } = await getWorkspaceConfig()
  const now = Math.floor(Date.now() / 1000)
  const entries = Object.entries(values)
  const changedKeys = entries
    .filter(([key, val]) => configValueString(config, key) !== val)
    .map(([key]) => key)

  const [, err] = await transaction(async () => {
    for (const [key, value] of entries) {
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
      const id = `aud-${crypto.randomUUID()}`
      const summary = `Updated ${section} settings: ${changedKeys.join(', ')}.`
      const metadata = JSON.stringify({ section, changedKeys })
      await sql`
        INSERT INTO admin_audit_logs (
          id, actor_id, actor_name, actor_handle, action, category,
          target_type, target_id, target_label, summary, metadata, created_at
        ) VALUES (
          ${id}, ${actor.id}, ${actor.name}, ${actor.handle},
          'settings.updated', 'settings', 'settings', ${section},
          ${section}, ${summary}, ${metadata}, ${now}
        )
      `
    }
  })

  if (err) {
    return { error: 'Could not save settings. Please try again.' }
  }

  return { changedKeys }
}
