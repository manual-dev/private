import { sql } from '#database'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'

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

export type InviteStatus = 'active' | 'exhausted' | 'expired' | 'revoked'

export function classifyInvite(inv: InviteRow, now: number): InviteStatus {
  if (inv.revoked_at !== null) return 'revoked'
  if (inv.expires_at !== null && inv.expires_at <= now) return 'expired'
  if (inv.uses >= inv.max_uses) return 'exhausted'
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
  const counts = { all: all.length, active: 0, exhausted: 0, expired: 0, revoked: 0 }
  for (const inv of all) {
    counts[classifyInvite(inv, now)] += 1
  }

  const invites = filter === 'all' ? all : all.filter((inv) => classifyInvite(inv, now) === filter)
  return { invites, counts, now, config }
}
