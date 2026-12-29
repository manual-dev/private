export const ROLE_OPTIONS = [
  'Member',
  'Editorial',
  'Themes',
  'Design Lead',
  'Steward',
  'Maintainer'
] as const

export type UserRole = (typeof ROLE_OPTIONS)[number]

export const USER_STATUS_OPTIONS = ['active', 'suspended'] as const
export type UserStatus = (typeof USER_STATUS_OPTIONS)[number]

export const AUDIT_CATEGORIES = [
  'security',
  'members',
  'invites',
  'sessions',
  'storage',
  'settings',
  'system'
] as const

export type AuditCategory = (typeof AUDIT_CATEGORIES)[number]

export const TIMEZONE_OPTIONS = [
  'UTC',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Copenhagen',
  'Asia/Tokyo',
  'Asia/Singapore',
  'Australia/Sydney'
] as const

export interface AdminNavItem {
  href: string
  label: string
  icon: string
  exact?: boolean
}

export interface AdminNavGroup {
  label: string
  items: AdminNavItem[]
}

export const ADMIN_SETTINGS_TABS = [
  { href: '/admin/settings', label: 'General', icon: 'sliders-horizontal', key: 'general' },
  { href: '/admin/settings/access', label: 'Access', icon: 'key', key: 'access' },
  { href: '/admin/settings/appearance', label: 'Appearance', icon: 'palette', key: 'appearance' },
  { href: '/admin/settings/notifications', label: 'Notifications', icon: 'bell', key: 'notifications' },
  { href: '/admin/settings/storage', label: 'Storage', icon: 'hard-drives', key: 'storage' },
  { href: '/admin/settings/policies', label: 'Policies', icon: 'shield-check', key: 'policies' }
] as const

export type SettingsSectionKey = (typeof ADMIN_SETTINGS_TABS)[number]['key']

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/admin', label: 'Overview', icon: 'chart-bar', exact: true },
      { href: '/admin/users', label: 'Members', icon: 'users' },
      { href: '/admin/invites', label: 'Invites', icon: 'user-plus' },
      { href: '/admin/sessions', label: 'Sessions', icon: 'lock' }
    ]
  },
  {
    label: 'Operations',
    items: [
      { href: '/admin/storage', label: 'Storage', icon: 'hard-drives' },
      { href: '/admin/audit', label: 'Audit Log', icon: 'clock-counter-clockwise' },
      { href: '/admin/system', label: 'System', icon: 'cpu' }
    ]
  },
  {
    label: 'Settings',
    items: ADMIN_SETTINGS_TABS.map((tab) => ({
      href: tab.href,
      label: tab.label,
      icon: tab.icon,
      exact: tab.key === 'general'
    }))
  }
]

export interface AdminUserRow {
  id: string
  email: string
  name: string
  handle: string
  role: string
  avatar: string
  banner: string
  bio: string
  location: string
  city: string
  tz: string
  joined: string
  website: string | null
  online: number
  presence: string
  verified: number
  is_admin: number
  status: string
  created_at: number
  last_seen_at: number | null
  active_sessions: number
}

export interface AdminInviteRow {
  id: string
  code: string
  email: string | null
  role: string
  max_uses: number
  uses: number
  note: string
  created_by: string | null
  created_by_name: string | null
  created_at: number
  expires_at: number | null
  revoked_at: number | null
}

export interface AdminSessionRow {
  id: string
  user_id: string
  created_at: number
  expires_at: number
  user_name: string
  user_handle: string
  user_email: string
  user_avatar: string
  user_role: string
  user_is_admin: number
  user_status: string
  is_current: boolean
  is_expired: boolean
}

export interface AdminUploadRow {
  id: number
  key: string
  filename: string
  mime_type: string
  size: number
  width: number | null
  height: number | null
  created_at: string
}

export interface AdminAuditRow {
  id: string
  actor_id: string | null
  actor_name: string
  actor_handle: string
  action: string
  category: string
  target_type: string
  target_id: string
  target_label: string
  summary: string
  metadata: string
  created_at: number
}

export function isSafeUrl(raw: string): boolean {
  const value = raw.trim()
  if (!value) {
    return true
  }
  if (value.startsWith('/') && !value.startsWith('//')) {
    return true
  }
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = bytes
  let idx = 0
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024
    idx += 1
  }
  const digits = idx === 0 ? 0 : value >= 10 ? 1 : 2
  return `${value.toFixed(digits)} ${units[idx]}`
}

export function formatRelativeTime(unixSeconds: number | null | undefined): string {
  if (!unixSeconds || unixSeconds <= 0) {
    return 'Never'
  }
  const diff = Math.floor(Date.now() / 1000) - unixSeconds
  if (diff < 0) {
    const ahead = Math.abs(diff)
    if (ahead < 3600) {
      return `in ${Math.max(1, Math.round(ahead / 60))}m`
    }
    if (ahead < 86400) {
      return `in ${Math.round(ahead / 3600)}h`
    }
    return `in ${Math.round(ahead / 86400)}d`
  }
  if (diff < 60) {
    return 'Just now'
  }
  if (diff < 3600) {
    return `${Math.floor(diff / 60)}m ago`
  }
  if (diff < 86400) {
    return `${Math.floor(diff / 3600)}h ago`
  }
  if (diff < 86400 * 30) {
    return `${Math.floor(diff / 86400)}d ago`
  }
  return new Date(unixSeconds * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function formatTimestamp(unixSeconds: number | null | undefined): string {
  if (!unixSeconds || unixSeconds <= 0) {
    return '—'
  }
  return new Date(unixSeconds * 1000).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatUptime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const days = Math.floor(safe / 86400)
  const hours = Math.floor((safe % 86400) / 3600)
  const mins = Math.floor((safe % 3600) / 60)
  if (days > 0) {
    return `${days}d ${hours}h ${mins}m`
  }
  if (hours > 0) {
    return `${hours}h ${mins}m`
  }
  if (mins > 0) {
    return `${mins}m ${safe % 60}s`
  }
  return `${safe}s`
}

export function redirectWithNotice(
  pathname: string,
  notice: { saved?: string; error?: string },
  extraParams?: Record<string, string | undefined>
): Response {
  const params = new URLSearchParams()
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) {
      if (v) {
        params.set(k, v)
      }
    }
  }
  if (notice.saved) {
    params.set('saved', notice.saved)
  }
  if (notice.error) {
    params.set('error', notice.error)
  }
  const qs = params.toString()
  return new Response(null, {
    status: 303,
    headers: { Location: qs ? `${pathname}?${qs}` : pathname }
  })
}

export function safeJsonPretty(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    return raw || '{}'
  }
}

export function classifyMimeGroup(mime: string): 'images' | 'documents' | 'audio' | 'other' {
  const lower = mime.toLowerCase()
  if (lower.startsWith('image/')) {
    return 'images'
  }
  if (lower.startsWith('audio/')) {
    return 'audio'
  }
  if (
    lower.startsWith('text/') ||
    lower === 'application/pdf' ||
    lower.includes('document') ||
    lower.includes('json')
  ) {
    return 'documents'
  }
  return 'other'
}
