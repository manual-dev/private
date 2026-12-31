import {
  AlreadyExistsError,
  RecordId,
  getSession,
  idStr,
  raw,
  surql
} from '#database'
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
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length])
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
  const db = await getSession()
  try {
    await db
      .query(surql`
        CREATE ${new RecordId('admin_invite', id)} CONTENT {
          code: ${code},
          email: ${email},
          role: ${role},
          max_uses: ${maxUses},
          uses: 0,
          note: ${note},
          created_by: $auth.id,
          created_at: time::now(),
          expires_at: ${
            expiresDays > 0
              ? raw(`time::now() + ${expiresDays}d`)
              : null
          }
        }
      `)
      .collect()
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

  const id = idStr(str(data.invite_id))
  const db = await getSession()
  const inviteRid = new RecordId('admin_invite', id)
  const [rows] = await db
    .query<
      [Array<{ id: string; code: string; revoked_at: string | null }>]
    >(surql`
      SELECT record::id(id) AS id, code, revoked_at FROM ${inviteRid} LIMIT 1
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
    targetId: inv.id,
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
  const db = await getSession()
  const filterCond =
    filter === 'revoked'
      ? 'revoked_at != NONE'
      : filter === 'expired'
        ? 'revoked_at = NONE AND expires_at != NONE AND expires_at <= time::now()'
        : filter === 'exhausted'
          ? 'revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses >= max_uses'
          : filter === 'active'
            ? 'revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses < max_uses'
            : 'true'

  const [[invites, countRows], { config }] = await Promise.all([
    db
      .query<
        [
          InviteRow[],
          Array<{
            all: number
            active: number
            exhausted: number
            expired: number
            revoked: number
          }>
        ]
      >(surql`
        SELECT
          record::id(id) AS id,
          code, email, role, max_uses, uses, note,
          <string> created_at AS created_at,
          IF expires_at != NONE { <string> expires_at } ELSE { NONE } AS expires_at,
          IF revoked_at != NONE { <string> revoked_at } ELSE { NONE } AS revoked_at,
          IF revoked_at != NONE { 'revoked' }
            ELSE IF expires_at != NONE AND expires_at <= time::now() { 'expired' }
            ELSE IF uses >= max_uses { 'exhausted' }
            ELSE { 'active' }
          AS status
        FROM admin_invite
        WHERE ${raw(filterCond)}
        ORDER BY created_at DESC;
        SELECT
          count() AS all,
          count(revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses < max_uses) AS active,
          count(revoked_at = NONE AND (expires_at = NONE OR expires_at > time::now()) AND uses >= max_uses) AS exhausted,
          count(revoked_at = NONE AND expires_at != NONE AND expires_at <= time::now()) AS expired,
          count(revoked_at != NONE) AS revoked
        FROM admin_invite
        GROUP ALL;
      `)
      .collect(),
    getWorkspaceConfig()
  ])

  return {
    invites: invites ?? [],
    counts: countRows?.[0] ?? {
      all: 0,
      active: 0,
      exhausted: 0,
      expired: 0,
      revoked: 0
    },
    config
  }
}
