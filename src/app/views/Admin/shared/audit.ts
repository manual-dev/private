import { RecordId, getSession, idStr, surql } from '#database'

import type { AuthUser } from '../../../lib/auth.ts'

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
  actor: string | null
  actor_name: string
  actor_handle: string
  action: string
  category: string
  target_type: string
  target_id: string
  target_label: string
  summary: string
  metadata: Record<string, unknown>
  created_at: string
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
  const db = await getSession()
  await db
    .query(surql`
      CREATE ${new RecordId('admin_audit_log', `aud-${crypto.randomUUID()}`)} CONTENT {
        actor: ${new RecordId('user', idStr(input.actor.id))},
        actor_name: ${input.actor.name},
        actor_handle: ${input.actor.handle},
        action: ${input.action},
        category: ${input.category},
        target_type: ${input.targetType},
        target_id: ${input.targetId},
        target_label: ${input.targetLabel},
        summary: ${input.summary},
        metadata: ${input.metadata ?? {}},
        created_at: time::now()
      }
    `)
    .collect()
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

function toMs(value: string | number | Date | null | undefined): number {
  if (!value) return 0
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value > 1e12 ? value : value * 1000
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatRelativeTime(
  value: string | number | Date | null | undefined
): string {
  const ms = toMs(value)
  if (ms <= 0) return 'Never'
  const diff = Math.floor((Date.now() - ms) / 1000)
  if (diff < 0) {
    const ahead = Math.abs(diff)
    if (ahead < 3600)
      return `in ${Math.max(1, Math.round(ahead / 60))}m`
    if (ahead < 86400) return `in ${Math.round(ahead / 3600)}h`
    return `in ${Math.round(ahead / 86400)}d`
  }
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function formatTimestamp(
  value: string | number | Date | null | undefined
): string {
  const ms = toMs(value)
  if (ms <= 0) return '—'
  return new Date(ms).toLocaleString('en-US', {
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
