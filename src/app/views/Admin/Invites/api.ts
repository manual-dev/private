import { RecordId, getSession, idStr, surql } from '#database'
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

function toMs(value: string | number | Date | null | undefined): number {
  if (!value) return 0
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value > 1e12 ? value : value * 1000
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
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
  const expiresAt =
    Number.isFinite(expiresDaysRaw) && expiresDaysRaw > 0
      ? new Date(
          Date.now() +
            Math.round(Math.min(3650, expiresDaysRaw)) * 86_400_000
        )
      : undefined
  const note = str(data.note).slice(0, 160)

  const db = await getSession()
  const [existingRows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM admin_invite WHERE string::uppercase(code) = ${code} LIMIT 1
    `)
    .collect()

  if (existingRows && existingRows.length > 0) {
    return redirectWithNotice('/admin/invites', {
      error: `Code ${code} already exists.`
    })
  }

  const id = `inv-${crypto.randomUUID()}`
  const inviteRid = new RecordId('admin_invite', id)
  try {
    await db
      .query(surql`
        CREATE ${inviteRid} CONTENT {
          code: ${code},
          email: ${email},
          role: ${role},
          max_uses: ${maxUses},
          uses: 0,
          note: ${note},
          created_by: ${new RecordId('user', idStr(admin.id))},
          created_at: time::now(),
          expires_at: ${expiresAt}
        }
      `)
      .collect()
  } catch {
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
      expiresAt: expiresAt ? expiresAt.toISOString() : null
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

  const id = idStr(str(data.invite_id))
  const db = await getSession()
  const inviteRid = new RecordId('admin_invite', id)
  const [rows] = await db
    .query<
      [Array<{ id: RecordId; code: string; revoked_at: string | null }>]
    >(surql`
      SELECT id, code, revoked_at FROM ${inviteRid} LIMIT 1
    `)
    .collect()
  const inv = rows?.[0]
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
    .query(surql`UPDATE ${inviteRid} SET revoked_at = time::now()`)
    .collect()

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
}

export type InviteStatus =
  'active' | 'exhausted' | 'expired' | 'revoked'

export function classifyInvite(
  inv: InviteRow,
  nowMs: number
): InviteStatus {
  if (inv.revoked_at) {
    return 'revoked'
  }
  if (inv.expires_at && toMs(inv.expires_at) <= nowMs) {
    return 'expired'
  }
  if (inv.uses >= inv.max_uses) {
    return 'exhausted'
  }
  return 'active'
}

export async function listInvites(filter: string = 'all') {
  const now = Date.now()
  const db = await getSession()
  const [[rows, allCnt, activeCnt, exhaustedCnt, expiredCnt, revokedCnt], { config }] =
    await Promise.all([
      db
        .query<
          [
            Array<Omit<InviteRow, 'id'> & { id: RecordId }>,
            { c: number }[],
            { c: number }[],
            { c: number }[],
            { c: number }[],
            { c: number }[]
          ]
        >(surql`
          SELECT id, code, email, role, max_uses, uses, note, created_at, expires_at, revoked_at
          FROM admin_invite
          WHERE (
            ${filter} = 'all'
            OR (${filter} = 'revoked' AND revoked_at != NONE)
            OR (${filter} = 'expired' AND revoked_at = NONE AND expires_at != NONE AND expires_at <= time::now())
            OR (${filter} = 'exhausted' AND revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses >= max_uses)
            OR (${filter} = 'active' AND revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses < max_uses)
          )
          ORDER BY created_at DESC;
          SELECT count() AS c FROM admin_invite GROUP ALL;
          SELECT count() AS c FROM admin_invite WHERE revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses < max_uses GROUP ALL;
          SELECT count() AS c FROM admin_invite WHERE revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses >= max_uses GROUP ALL;
          SELECT count() AS c FROM admin_invite WHERE revoked_at = NONE AND expires_at != NONE AND expires_at <= time::now() GROUP ALL;
          SELECT count() AS c FROM admin_invite WHERE revoked_at != NONE GROUP ALL;
        `)
        .collect(),
      getWorkspaceConfig()
    ])

  const invites: InviteRow[] = (rows ?? []).map((inv) => ({
    ...inv,
    id: idStr(inv.id),
    created_at: inv.created_at ? String(inv.created_at) : '',
    revoked_at: inv.revoked_at ? String(inv.revoked_at) : null,
    expires_at: inv.expires_at ? String(inv.expires_at) : null,
    email: inv.email ?? null
  }))
  const counts = {
    all: Number(allCnt?.[0]?.c ?? 0),
    active: Number(activeCnt?.[0]?.c ?? 0),
    exhausted: Number(exhaustedCnt?.[0]?.c ?? 0),
    expired: Number(expiredCnt?.[0]?.c ?? 0),
    revoked: Number(revokedCnt?.[0]?.c ?? 0)
  }

  return { invites, counts, now, config }
}
