import { getContext } from '#context'
import { getSession, idStr, surql } from '#database'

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
  updated_at: string | null
  updated_by: string | null
  section: string
  group_label: string
  label: string
  description: string
  input_type: SettingInputType
  options: string[]
  placeholder: string
  icon: string
  min_val: number | null
  max_val: number | null
  is_required: boolean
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

function toIso(value: unknown): string | null {
  if (!value) return null
  if (value instanceof Date) return value.toISOString()
  return String(value)
}

export function invalidateWorkspaceConfigCache(): void {
  try {
    getContext().workspaceConfigPromise = undefined
  } catch {
    // outside request context
  }
}

export async function listSettingSections(): Promise<
  SettingSectionRow[]
> {
  const db = await getSession()
  const [rows] = await db
    .query<[SettingSectionRow[]]>(surql`
      SELECT key, title, subtitle, icon, sort_order
      FROM admin_setting_section
      ORDER BY sort_order ASC, title ASC
    `)
    .collect()
  return rows ?? []
}

export async function listSettingRecords(options?: {
  section?: string
  q?: string
}): Promise<SettingRecord[]> {
  const section = options?.section?.trim() ?? ''
  const q = options?.q?.trim().toLowerCase() ?? ''
  const db = await getSession()
  const [rows] = await db
    .query<[Record<string, unknown>[]]>(surql`
      SELECT
        key, value, updated_at, updated_by, section, group_label,
        label, description, input_type, options, placeholder,
        icon, min_val, max_val, is_required, sort_order
      FROM admin_setting
      WHERE (${section} = '' OR section = ${section})
        AND (
          ${q} = ''
          OR string::contains(string::lowercase(label), ${q})
          OR string::contains(string::lowercase(description), ${q})
          OR string::contains(string::lowercase(group_label), ${q})
          OR string::contains(string::lowercase(section), ${q})
          OR string::contains(string::lowercase(key), ${q})
        )
      ORDER BY section ASC, sort_order ASC, key ASC
    `)
    .collect()

  return (rows ?? []).map((row) => ({
    key: String(row.key ?? ''),
    value: String(row.value ?? ''),
    updated_at: toIso(row.updated_at),
    updated_by: row.updated_by ? idStr(row.updated_by) : null,
    section: String(row.section ?? 'general'),
    group_label: String(row.group_label ?? ''),
    label: String(row.label ?? ''),
    description: String(row.description ?? ''),
    input_type: (row.input_type as SettingInputType) ?? 'text',
    options: Array.isArray(row.options)
      ? row.options.filter((v): v is string => typeof v === 'string')
      : [],
    placeholder: String(row.placeholder ?? ''),
    icon: String(row.icon ?? 'sliders-horizontal'),
    min_val: typeof row.min_val === 'number' ? row.min_val : null,
    max_val: typeof row.max_val === 'number' ? row.max_val : null,
    is_required: Boolean(row.is_required),
    sort_order: Number(row.sort_order ?? 0)
  }))
}

export async function getSettingOptionsFromDb(
  key: string
): Promise<string[]> {
  const db = await getSession()
  const [rows] = await db
    .query<[{ options?: string[] }[]]>(surql`
      SELECT options FROM admin_setting WHERE key = ${key} LIMIT 1
    `)
    .collect()
  const opts = rows?.[0]?.options
  return Array.isArray(opts)
    ? opts.filter((v): v is string => typeof v === 'string')
    : []
}

export async function getWorkspaceConfig(): Promise<{
  config: WorkspaceConfig
  lastUpdatedAt: string | null
}> {
  let ctx: ReturnType<typeof getContext> | undefined
  try {
    ctx = getContext()
  } catch {
    ctx = undefined
  }
  if (ctx?.workspaceConfigPromise) {
    return ctx.workspaceConfigPromise as Promise<{
      config: WorkspaceConfig
      lastUpdatedAt: string | null
    }>
  }

  const promise = (async () => {
    const rows = await listSettingRecords()
    const map = new Map<string, string>()
    let lastUpdatedAt: string | null = null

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
        site_name: text('site_name').trim() || 'Hearth Community',
        site_tagline: text('site_tagline'),
        site_description: text('site_description'),
        support_email: text('support_email'),
        default_timezone: text('default_timezone') || 'UTC',
        maintenance_mode: flag('maintenance_mode'),
        maintenance_message: text('maintenance_message'),
        allow_registration: map.get('allow_registration') !== 'false',
        require_invite_code: flag('require_invite_code'),
        default_role: text('default_role') || 'Member',
        min_password_length: num('min_password_length') || 8,
        session_ttl_days: num('session_ttl_days') || 30,
        max_sessions_per_user: num('max_sessions_per_user') || 5,
        allow_custom_avatars: map.get('allow_custom_avatars') !== 'false',
        allow_profile_banners: map.get('allow_profile_banners') !== 'false',
        terms_url: safePublicUrl(text('terms_url')),
        privacy_url: safePublicUrl(text('privacy_url')),
        code_of_conduct_url: safePublicUrl(text('code_of_conduct_url'))
      },
      lastUpdatedAt
    }
  })()

  if (ctx) {
    ctx.workspaceConfigPromise = promise
  }
  return promise
}
