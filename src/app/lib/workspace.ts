import { getContext } from '#context'
import { getSession, surql } from '#database'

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

const DEFAULT_CONFIG: WorkspaceConfig = {
  site_name: 'Hearth Community',
  site_tagline: '',
  site_description: '',
  support_email: '',
  default_timezone: 'UTC',
  maintenance_mode: false,
  maintenance_message: '',
  allow_registration: true,
  require_invite_code: false,
  default_role: 'Member',
  min_password_length: 8,
  session_ttl_days: 30,
  max_sessions_per_user: 5,
  allow_custom_avatars: true,
  allow_profile_banners: true,
  terms_url: '',
  privacy_url: '',
  code_of_conduct_url: ''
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
  const q = options?.q?.trim() ?? ''
  const db = await getSession()
  const [rows] = await db
    .query<[SettingRecord[]]>(surql`
      SELECT
        key, value, updated_at,
        IF updated_by != NONE { record::id(updated_by) } ELSE { NONE } AS updated_by,
        section, group_label, label, description, input_type, options,
        placeholder, icon, min_val, max_val, is_required, sort_order
      FROM admin_setting
      WHERE (${section} = '' OR section = ${section})
        AND (
          ${q} = ''
          OR label @1@ ${q}
          OR string::contains(string::lowercase(key), string::lowercase(${q}))
          OR string::contains(string::lowercase(section), string::lowercase(${q}))
          OR string::contains(string::lowercase(group_label), string::lowercase(${q}))
        )
      ORDER BY section ASC, sort_order ASC, key ASC
    `)
    .collect()
  return rows ?? []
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
  return rows?.[0]?.options ?? []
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
    const db = await getSession()
    const [row] = await db
      .query<[ (WorkspaceConfig & { updated_at?: string | Date | null }) | null ]>(
        surql`SELECT * FROM ONLY admin_config:main`
      )
      .collect()
    if (!row) {
      return { config: { ...DEFAULT_CONFIG }, lastUpdatedAt: null }
    }
    const lastUpdatedAt = row.updated_at ? String(row.updated_at) : null
    return {
      config: { ...DEFAULT_CONFIG, ...row },
      lastUpdatedAt
    }
  })()

  if (ctx) {
    ctx.workspaceConfigPromise = promise
  }
  return promise
}
