import { getContext } from '#context'
import { getSession, surql } from '#database'
import {
  getOrm,
  idStr,
  type AdminConfigRecord,
  type AdminSettingRecord,
  type AdminSettingSectionRecord
} from '#db'

export type SettingInputType = AdminSettingRecord['input_type']
export type SettingSectionRow = Omit<AdminSettingSectionRecord, 'id'>

export interface SettingRecord
  extends Omit<AdminSettingRecord, 'id' | 'updated_at' | 'updated_by'> {
  updated_at: string | null
  updated_by: string | null
}

export type WorkspaceConfig = Omit<
  AdminConfigRecord,
  'id' | 'updated_at' | 'updated_by'
>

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

function toIsoOrNull(value: unknown): string | null {
  if (!value) return null
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString()
  }
  return String(value)
}

export function invalidateWorkspaceConfigCache(): void {
  try {
    getContext().workspaceConfigPromise = undefined
  } catch {
    // outside request context
  }
}

export async function listSettingSections(): Promise<SettingSectionRow[]> {
  const db = await getOrm()
  return db
    .select('admin_setting_section')
    .orderBy('sort_order', 'ASC')
    .orderBy('title', 'ASC')
    .return((s) => ({
      key: s.key,
      title: s.title,
      subtitle: s.subtitle,
      icon: s.icon,
      sort_order: s.sort_order
    }))
}

export async function listSettingRecords(options?: {
  section?: string
  q?: string
}): Promise<SettingRecord[]> {
  const section = options?.section?.trim() ?? ''
  const q = options?.q?.trim() ?? ''

  // Use BM25 fulltext index when a search query is provided.
  if (q) {
    const db = await getSession()
    const [rows] = await db
      .query<[Array<Omit<AdminSettingRecord, 'id' | 'updated_at' | 'updated_by'> & { updated_at?: unknown; updated_by?: unknown }>]>(surql`
        SELECT
          key, value, updated_at, updated_by,
          section, group_label, label, description, input_type, options,
          placeholder, icon, min_val, max_val, is_required, sort_order
        FROM admin_setting
        WHERE (${section} = '' OR section = ${section})
          AND (
            label @1@ ${q}
            OR string::contains(string::lowercase(key), string::lowercase(${q}))
            OR string::contains(string::lowercase(section), string::lowercase(${q}))
            OR string::contains(string::lowercase(group_label), string::lowercase(${q}))
          )
        ORDER BY section ASC, sort_order ASC, key ASC
      `)
      .collect()
    return (rows ?? []).map((r) => ({
      ...r,
      updated_at: toIsoOrNull(r.updated_at as Parameters<typeof toIsoOrNull>[0]),
      updated_by: r.updated_by ? idStr(r.updated_by) : null,
      min_val: r.min_val ?? undefined,
      max_val: r.max_val ?? undefined
    }))
  }

  const db = await getOrm()
  const base = db.select('admin_setting')
  const filtered = section ? base.where((s) => s.section.eq(section)) : base
  const rows = await filtered
    .orderBy('section', 'ASC')
    .orderBy('sort_order', 'ASC')
    .orderBy('key', 'ASC')

  return rows.map((r) => ({
    key: r.key,
    value: r.value,
    section: r.section,
    group_label: r.group_label,
    label: r.label,
    description: r.description,
    input_type: r.input_type,
    options: r.options,
    placeholder: r.placeholder,
    icon: r.icon,
    min_val: r.min_val ?? undefined,
    max_val: r.max_val ?? undefined,
    is_required: r.is_required,
    sort_order: r.sort_order,
    updated_at: toIsoOrNull(r.updated_at as Parameters<typeof toIsoOrNull>[0]),
    updated_by: r.updated_by ? idStr(r.updated_by) : null
  }))
}

export async function getSettingOptionsFromDb(
  key: string
): Promise<string[]> {
  const db = await getOrm()
  const [row] = await db
    .select('admin_setting')
    .where((s) => s.key.eq(key))
    .limit(1)
    .return((s) => ({ options: s.options }))
  return row?.options ?? []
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
    const db = await getOrm()
    const [row] = await db.select('admin_config', 'main')
    if (!row) {
      return { config: { ...DEFAULT_CONFIG }, lastUpdatedAt: null }
    }
    const { id: _id, updated_at, updated_by: _updatedBy, ...rest } = row
    return {
      config: { ...DEFAULT_CONFIG, ...rest },
      lastUpdatedAt: toIsoOrNull(updated_at)
    }
  })()

  if (ctx) {
    ctx.workspaceConfigPromise = promise
  }
  return promise
}
