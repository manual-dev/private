import { AlreadyExistsError } from '#database'
import { RecordId, getOrm, idStr, toRecordId } from '#db'
import { requireAdmin } from '../../../lib/auth.ts'
import { toMs } from '../../../lib/format.ts'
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
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length])
  return `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}`
}

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function toIso(value: unknown): string | null {
  const ms = toMs(value as Parameters<typeof toMs>[0])
  return ms > 0 ? new Date(ms).toISOString() : null
}

function deriveInviteStatus(
  row: { revoked_at?: unknown; expires_at?: unknown; uses: number; max_uses: number },
  nowMs: number
): InviteStatus {
  if (toMs(row.revoked_at as Parameters<typeof toMs>[0]) > 0) return 'revoked'
  const expMs = toMs(row.expires_at as Parameters<typeof toMs>[0])
  if (expMs > 0 && expMs <= nowMs) return 'expired'
  if (row.uses >= row.max_uses) return 'exhausted'
  return 'active'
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

  const email = str(data.email).toLowerCase() || undefined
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
  const expiresDays =
    Number.isFinite(expiresDaysRaw) && expiresDaysRaw > 0
      ? Math.round(Math.min(3650, expiresDaysRaw))
      : 0
  const note = str(data.note).slice(0, 160)

  const id = `inv-${crypto.randomUUID()}`
  const db = await getOrm()
  const now = new Date()
  try {
    await db.create('admin_invite', id).set({
      code,
      email,
      role,
      max_uses: maxUses,
      uses: 0,
      note,
      created_by: new RecordId('user', idStr(admin.id)),
      created_at: now,
      expires_at:
        expiresDays > 0
          ? new Date(now.getTime() + expiresDays * 86_400_000)
          : undefined
    })
  } catch (cause) {
    if (cause instanceof AlreadyExistsError) {
      return redirectWithNotice('/admin/invites', {
        error: `Code ${code} already exists.`
      })
    }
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
    metadata: {
      role,
      maxUses,
      email: email ?? null,
      expiresDays: expiresDays || null
    }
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

  const inviteRid = toRecordId('admin_invite', str(data.invite_id))
  if (!inviteRid) {
    return redirectWithNotice('/admin/invites', {
      error: 'Invite code not found.'
    })
  }

  const db = await getOrm()
  const [inv] = await db
    .select('admin_invite')
    .where((i) => i.id.eq(inviteRid))
    .limit(1)
    .return((i) => ({ id: i.id, code: i.code, revoked_at: i.revoked_at }))

  if (!inv) {
    return redirectWithNotice('/admin/invites', {
      error: 'Invite code not found.'
    })
  }
  if (inv.revoked_at) {
    return redirectWithNotice('/admin/invites', {
      saved: `Invite ${inv.code} is already revoked.`
    })
  }

  await db
    .update('admin_invite')
    .where((i) => i.id.eq(inviteRid))
    .merge({ revoked_at: new Date() })

  await logAuditEvent({
    actor: admin,
    action: 'invite.revoked',
    category: 'invites',
    targetType: 'invite',
    targetId: idStr(inv.id),
    targetLabel: inv.code,
    summary: `Revoked invite code ${inv.code}.`
  })

  return redirectWithNotice('/admin/invites', {
    saved: `Revoked invite ${inv.code}.`
  })
}

export type InviteStatus = 'active' | 'exhausted' | 'expired' | 'revoked'

export interface InviteRow {
  id: string
  code: string
  email: string | null
  role: string
  max_uses: number
  uses: number
  note: string
  created_at: string
  expires_at: string | null
  revoked_at: string | null
  status: InviteStatus
}

export async function listInvites(filter: string = 'all') {
  const db = await getOrm()
  const [rawRows, { config }] = await Promise.all([
    db
      .select('admin_invite')
      .orderBy((i) => i.created_at, 'DESC')
      .return((i) => ({
        id: i.id,
        code: i.code,
        email: i.email,
        role: i.role,
        max_uses: i.max_uses,
        uses: i.uses,
        note: i.note,
        created_at: i.created_at,
        expires_at: i.expires_at,
        revoked_at: i.revoked_at
      })),
    getWorkspaceConfig()
  ])

  const nowMs = Date.now()
  const counts = { all: 0, active: 0, exhausted: 0, expired: 0, revoked: 0 }
  const allRows: InviteRow[] = rawRows.map((row) => {
    const status = deriveInviteStatus(row, nowMs)
    counts.all += 1
    counts[status] += 1
    return {
      id: idStr(row.id),
      code: row.code,
      email: row.email ?? null,
      role: row.role,
      max_uses: row.max_uses,
      uses: row.uses,
      note: row.note,
      created_at: toIso(row.created_at) ?? '',
      expires_at: toIso(row.expires_at),
      revoked_at: toIso(row.revoked_at),
      status
    }
  })

  const invites =
    filter === 'revoked' ||
    filter === 'expired' ||
    filter === 'exhausted' ||
    filter === 'active'
      ? allRows.filter((row) => row.status === filter)
      : allRows

  return { invites, counts, config }
}
