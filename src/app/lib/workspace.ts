import { surql, surqlOne } from '#database'

export type SettingInputType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'url'
  | 'number'
  | 'select'
  | 'toggle'

export interface SettingSectionRow {
  key: string
  title: string
  subtitle: string
  icon: string
  sort_order: number
}

export interface SettingRecord {
  key: string
  value: string
  updated_at: number
  updated_by: string | null
  section: string
  group_label: string
  label: string
  description: string
  input_type: SettingInputType
  options_json: string
  placeholder: string
  icon: string
  min_val: number | null
  max_val: number | null
  is_required: number
  sort_order: number
}

export interface WorkspaceConfig {
  site_name: string
  site_tagline: string
  site_description: string
  support_email: string
  default_timezone: string
  maintenance_mode: boolean
  maintenance_message: string
  allow_registration: boolean
  require_invite_code: boolean
  default_role: string
  min_password_length: number
  session_ttl_days: number
  max_sessions_per_user: number
  allow_custom_avatars: boolean
  allow_profile_banners: boolean
  terms_url: string
  privacy_url: string
  code_of_conduct_url: string
}

function safePublicUrl(raw: string): string {
  const value = raw.trim()
  if (!value) return ''
  if (value.startsWith('/') && !value.startsWith('//')) return value
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? value
      : ''
  } catch {
    return ''
  }
}

export function parseSettingOptions(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string')
      : []
  } catch {
    return []
  }
}

export async function listSettingSections(): Promise<
  SettingSectionRow[]
> {
  const [rows, err] = await surql<SettingSectionRow>`
    SELECT key, title, subtitle, icon, sort_order
    FROM admin_setting_section
    ORDER BY sort_order ASC, title ASC
  `
  if (err || !rows) return []
  return rows
}

export async function listSettingRecords(options?: {
  section?: string
  q?: string
}): Promise<SettingRecord[]> {
  const [rows, err] = await surql<SettingRecord>`
    SELECT
      key, value, updated_at, updated_by, section, group_label,
      label, description, input_type, options_json, placeholder,
      icon, min_val, max_val, is_required, sort_order
    FROM admin_setting
    ORDER BY section ASC, sort_order ASC, key ASC
  `
  if (err || !rows) return []
  const section = options?.section?.trim() ?? ''
  const q = options?.q?.trim().toLowerCase() ?? ''
  return rows.filter((row) => {
    if (section && row.section !== section) return false
    if (q) {
      const hay =
        `${row.label} ${row.description} ${row.group_label} ${row.section} ${row.key}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export async function getSettingOptionsFromDb(
  key: string
): Promise<string[]> {
  const [row] = await surqlOne<{ options_json: string }>`
    SELECT options_json FROM admin_setting WHERE key = ${key} LIMIT 1
  `
  return row ? parseSettingOptions(row.options_json) : []
}

export async function getWorkspaceConfig(): Promise<{
  config: WorkspaceConfig
  lastUpdatedAt: number | null
}> {
  const rows = await listSettingRecords()
  const map = new Map<string, string>()
  let lastUpdatedAt: number | null = null

  for (const row of rows) {
    map.set(row.key, row.value)
    if (
      row.updated_at &&
      (lastUpdatedAt === null || row.updated_at > lastUpdatedAt)
    ) {
      lastUpdatedAt = row.updated_at
    }
  }

  const text = (k: string) => map.get(k) ?? ''
  const flag = (k: string) => map.get(k) === 'true'
  const num = (k: string) => Number(map.get(k))

  return {
    config: {
      site_name: text('site_name').trim(),
      site_tagline: text('site_tagline'),
      site_description: text('site_description'),
      support_email: text('support_email'),
      default_timezone: text('default_timezone'),
      maintenance_mode: flag('maintenance_mode'),
      maintenance_message: text('maintenance_message'),
      allow_registration: flag('allow_registration'),
      require_invite_code: flag('require_invite_code'),
      default_role: text('default_role'),
      min_password_length: num('min_password_length'),
      session_ttl_days: num('session_ttl_days'),
      max_sessions_per_user: num('max_sessions_per_user'),
      allow_custom_avatars: flag('allow_custom_avatars'),
      allow_profile_banners: flag('allow_profile_banners'),
      terms_url: safePublicUrl(text('terms_url')),
      privacy_url: safePublicUrl(text('privacy_url')),
      code_of_conduct_url: safePublicUrl(text('code_of_conduct_url'))
    },
    lastUpdatedAt
  }
}
