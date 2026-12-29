import { sql } from '#database'

import type { AuthUser } from '../../../lib/auth.ts'

export const ROLE_OPTIONS = [
  'Member',
  'Editorial',
  'Themes',
  'Design Lead',
  'Steward',
  'Maintainer'
] as const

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

export const AUDIT_CATEGORIES = [
  'security',
  'members',
  'invites',
  'sessions',
  'settings'
] as const

export type AuditCategory = (typeof AUDIT_CATEGORIES)[number]

export interface AuditEntry {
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

export async function logAuditEvent(input: {
  actor: AuthUser
  action: string
  category: AuditCategory
  targetType: string
  targetId: string
  targetLabel: string
  summary: string
  metadata?: Record<string, unknown>
}): Promise<void> {
  const id = `aud-${crypto.randomUUID()}`
  const now = Math.floor(Date.now() / 1000)
  const metadata = JSON.stringify(input.metadata ?? {})
  await sql`
    INSERT INTO admin_audit_logs (
      id, actor_id, actor_name, actor_handle, action, category,
      target_type, target_id, target_label, summary, metadata, created_at
    ) VALUES (
      ${id}, ${input.actor.id}, ${input.actor.name}, ${input.actor.handle},
      ${input.action}, ${input.category}, ${input.targetType}, ${input.targetId},
      ${input.targetLabel}, ${input.summary}, ${metadata}, ${now}
    )
  `
}

export function isSafeUrl(raw: string): boolean {
  const value = raw.trim()
  if (!value) return true
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function formatRelativeTime(unixSeconds: number | null | undefined): string {
  if (!unixSeconds || unixSeconds <= 0) return 'Never'
  const diff = Math.floor(Date.now() / 1000) - unixSeconds
  if (diff < 0) {
    const ahead = Math.abs(diff)
    if (ahead < 3600) return `in ${Math.max(1, Math.round(ahead / 60))}m`
    if (ahead < 86400) return `in ${Math.round(ahead / 3600)}h`
    return `in ${Math.round(ahead / 86400)}d`
  }
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`
  return new Date(unixSeconds * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function formatTimestamp(unixSeconds: number | null | undefined): string {
  if (!unixSeconds || unixSeconds <= 0) return '—'
  return new Date(unixSeconds * 1000).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })
}

export function redirectWithNotice(
  pathname: string,
  notice: { saved?: string; error?: string },
  extraParams?: Record<string, string | undefined>
): Response {
  const params = new URLSearchParams()
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) {
      if (v) params.set(k, v)
    }
  }
  if (notice.saved) params.set('saved', notice.saved)
  if (notice.error) params.set('error', notice.error)
  const qs = params.toString()
  return new Response(null, {
    status: 303,
    headers: { Location: qs ? `${pathname}?${qs}` : pathname }
  })
}
