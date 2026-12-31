import { and, getOrm } from '#db'
import {
  getCurrentSessionJti,
  getCurrentUser,
  isAdmin
} from '../../../lib/auth.ts'

import type { AuthUser } from '../../../lib/auth.ts'

export async function resolveAdminGate(): Promise<{
  admin: AuthUser | null
  signedInUser: AuthUser | null
}> {
  const user = await getCurrentUser()
  if (isAdmin(user)) {
    return { admin: user, signedInUser: user }
  }
  return { admin: null, signedInUser: user }
}

export async function countActiveAdmins(): Promise<number> {
  const db = await getOrm()
  const rows = await db
    .select('user')
    .where((u) => and(u.is_admin.eq(true), u.status.eq('active')))
    .return((u) => ({ id: u.id }))
  return rows.length
}

export function getCurrentSessionIdHash(): string | null {
  return getCurrentSessionJti()
}
