import { sql } from '#database'
import { requireAdmin } from '../../../lib/auth.ts'
import {
  getSettingOptionsFromDb,
  getWorkspaceConfig
} from '../../../lib/workspace.ts'
import { logAuditEvent, redirectWithNotice } from '../shared/audit.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function generateInviteCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  const chars = Array.from(
    bytes,
    (b) => alphabet[b % alphabet.length]
  )
  return `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}`
}

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function createInviteAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/invites', {
      error: 'Administrator access required.'
    })
  }

  const [{ config }, allowedRoles] = await Promise.all([
    getWorkspaceConfig(),
    getSettingOptionsFromDb('default_role')
  ])

  const rawCode = str(data.code)
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
  const code = rawCode || generateInviteCode()
  if (code.length < 4 || code.length > 32) {
    return redirectWithNotice('/admin/invites', {
      error: 'Invite code must be 4–32 letters, numbers, or dashes.'
    })
  }

  const email = str(data.email).toLowerCase() || null
  if (email && !email.includes('@')) {
    return redirectWithNotice('/admin/invites', {
      error: 'Restricted email must be valid.'
    })
  }

  const roleInput = str(data.role) || config.default_role
  const role =
    allowedRoles.length === 0 || allowedRoles.includes(roleInput)
      ? roleInput
      : config.default_role
  const maxUses = Math.max(
    1,
    Math.min(500, Math.round(Number(str(data.max_uses)) || 1))
  )
  const expiresDaysRaw = Number(str(data.expires_days))
  const now = Math.floor(Date.now() / 1000)
  const expiresAt =
    Number.isFinite(expiresDaysRaw) && expiresDaysRaw > 0
      ? now + Math.round(Math.min(3650, expiresDaysRaw)) * 86400
      : null
  const note = str(data.note).slice(0, 160)

  const [existing] = await sql<{ id: string }>`
    SELECT id FROM admin_invites WHERE upper(code) = ${code} LIMIT 1
  `
  if (existing?.[0]) {
    return redirectWithNotice('/admin/invites', {
      error: `Code ${code} already exists.`
    })
  }

  const id = `inv-${crypto.randomUUID()}`
  const [, err] = await sql`
    INSERT INTO admin_invites (
      id, code, email, role, max_uses, uses, note, created_by, created_at, expires_at, revoked_at
    ) VALUES (
      ${id}, ${code}, ${email}, ${role}, ${maxUses}, 0, ${note}, ${admin.id}, ${now}, ${expiresAt}, NULL
    )
  `
  if (err) {
    return redirectWithNotice('/admin/invites', {
      error: 'Could not create invite code.'
    })
  }

  await logAuditEvent({
    actor: admin,
    action: 'invite.created',
    category: 'invites',
    targetType: 'invite',
    targetId: id,
    targetLabel: code,
    summary: `Created invite code ${code} (${role}, ${maxUses} max uses).`,
    metadata: { role, maxUses, email, expiresAt }
  })

  return redirectWithNotice('/admin/invites', {
    saved: `Created invite ${code}.`
  })
}

export async function revokeInviteAction({
  data
}: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/invites', {
      error: 'Administrator access required.'
    })
  }

  const id = str(data.invite_id)
  const [rows] = await sql<{
    id: string
    code: string
    revoked_at: number | null
  }>`
    SELECT id, code, revoked_at FROM admin_invites WHERE id = ${id} LIMIT 1
  `
  const inv = rows?.[0]
  if (!inv) {
    return redirectWithNotice('/admin/invites', {
      error: 'Invite code not found.'
    })
  }
  if (inv.revoked_at !== null) {
    return redirectWithNotice('/admin/invites', {
      saved: `Invite ${inv.code} is already revoked.`
    })
  }

  const now = Math.floor(Date.now() / 1000)
  await sql`UPDATE admin_invites SET revoked_at = ${now} WHERE id = ${id}`

  await logAuditEvent({
    actor: admin,
    action: 'invite.revoked',
    category: 'invites',
    targetType: 'invite',
    targetId: inv.id,
    targetLabel: inv.code,
    summary: `Revoked invite code ${inv.code}.`
  })

  return redirectWithNotice('/admin/invites', {
    saved: `Revoked invite ${inv.code}.`
  })
}

export interface InviteRow {
  id: string
  code: string
  email: string | null
  role: string
  max_uses: number
  uses: number
  note: string
  created_at: number
  expires_at: number | null
  revoked_at: number | null
}

export type InviteStatus =
  'active' | 'exhausted' | 'expired' | 'revoked'

export function classifyInvite(
  inv: InviteRow,
  now: number
): InviteStatus {
  if (inv.revoked_at !== null) {
    return 'revoked'
  }
  if (inv.expires_at !== null && inv.expires_at <= now) {
    return 'expired'
  }
  if (inv.uses >= inv.max_uses) {
    return 'exhausted'
  }
  return 'active'
}

export async function listInvites(filter: string = 'all') {
  const now = Math.floor(Date.now() / 1000)
  const [[rows], { config }] = await Promise.all([
    sql<InviteRow>`
      SELECT id, code, email, role, max_uses, uses, note, created_at, expires_at, revoked_at
      FROM admin_invites
      ORDER BY created_at DESC
    `,
    getWorkspaceConfig()
  ])

  const all = rows ?? []
  const counts = {
    all: all.length,
    active: 0,
    exhausted: 0,
    expired: 0,
    revoked: 0
  }
  for (const inv of all) {
    counts[classifyInvite(inv, now)] += 1
  }

  const invites =
    filter === 'all'
      ? all
      : all.filter((inv) => classifyInvite(inv, now) === filter)
  return { invites, counts, now, config }
}
