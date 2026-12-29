import { sql } from '#database'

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

export const DEFAULT_WORKSPACE_CONFIG: WorkspaceConfig = {
  site_name: 'dforum',
  site_tagline: 'Calm software for curious communities.',
  site_description:
    'A quiet, high-signal workspace for discussions, rooms, writing, events, and shared notes.',
  support_email: 'hello@example.com',
  default_timezone: 'UTC',
  maintenance_mode: false,
  maintenance_message: 'Scheduled maintenance in progress. We will be back shortly.',
  allow_registration: true,
  require_invite_code: false,
  default_role: 'Member',
  min_password_length: 8,
  session_ttl_days: 30,
  max_sessions_per_user: 10,
  allow_custom_avatars: true,
  allow_profile_banners: true,
  terms_url: '',
  privacy_url: '',
  code_of_conduct_url: ''
}

function clampInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const num = Number(raw)
  if (!Number.isFinite(num)) return fallback
  return Math.max(min, Math.min(max, Math.round(num)))
}

function safePublicUrl(raw: string | undefined): string {
  const value = (raw ?? '').trim()
  if (!value) return ''
  if (value.startsWith('/') && !value.startsWith('//')) return value
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? value : ''
  } catch {
    return ''
  }
}

export async function getWorkspaceConfig(): Promise<{
  config: WorkspaceConfig
  lastUpdatedAt: number | null
}> {
  const [rows, err] = await sql<{ key: string; value: string; updated_at: number }>`
    SELECT key, value, updated_at
    FROM admin_settings
  `
  const map = new Map<string, string>()
  let lastUpdatedAt: number | null = null

  if (!err && rows) {
    for (const row of rows) {
      map.set(row.key, row.value)
      if (row.updated_at && (lastUpdatedAt === null || row.updated_at > lastUpdatedAt)) {
        lastUpdatedAt = row.updated_at
      }
    }
  }

  return {
    config: {
      site_name: map.get('site_name')?.trim() || DEFAULT_WORKSPACE_CONFIG.site_name,
      site_tagline: map.get('site_tagline') ?? DEFAULT_WORKSPACE_CONFIG.site_tagline,
      site_description: map.get('site_description') ?? DEFAULT_WORKSPACE_CONFIG.site_description,
      support_email: map.get('support_email') ?? DEFAULT_WORKSPACE_CONFIG.support_email,
      default_timezone: map.get('default_timezone') || DEFAULT_WORKSPACE_CONFIG.default_timezone,
      maintenance_mode: map.get('maintenance_mode') === 'true',
      maintenance_message:
        map.get('maintenance_message') ?? DEFAULT_WORKSPACE_CONFIG.maintenance_message,
      allow_registration: map.get('allow_registration') !== 'false',
      require_invite_code: map.get('require_invite_code') === 'true',
      default_role: map.get('default_role') || DEFAULT_WORKSPACE_CONFIG.default_role,
      min_password_length: clampInt(map.get('min_password_length'), 8, 6, 64),
      session_ttl_days: clampInt(map.get('session_ttl_days'), 30, 1, 365),
      max_sessions_per_user: clampInt(map.get('max_sessions_per_user'), 10, 1, 100),
      allow_custom_avatars: map.get('allow_custom_avatars') !== 'false',
      allow_profile_banners: map.get('allow_profile_banners') !== 'false',
      terms_url: safePublicUrl(map.get('terms_url')),
      privacy_url: safePublicUrl(map.get('privacy_url')),
      code_of_conduct_url: safePublicUrl(map.get('code_of_conduct_url'))
    },
    lastUpdatedAt
  }
}
