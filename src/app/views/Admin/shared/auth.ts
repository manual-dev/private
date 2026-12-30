import { getSession, surql } from '#database'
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
  const db = await getSession()
  const [rows] = await db
    .query<[{ c: number }[]]>(surql`
      SELECT count() AS c FROM user WHERE is_admin = true AND status = 'active' GROUP ALL
    `)
    .collect()
  return Number(rows?.[0]?.c ?? 0)
}

export function getCurrentSessionIdHash(): string | null {
  return getCurrentSessionJti()
}
