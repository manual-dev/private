import { getContext } from '#context'
import { getSession, surql } from '#database'
import {
  getCurrentUser,
  isAdmin,
  SESSION_COOKIE_NAME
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
  try {
    const cookieHeader = getContext().request.headers.get('cookie')
    if (!cookieHeader) return null
    const token = new Bun.CookieMap(cookieHeader).get(
      SESSION_COOKIE_NAME
    )
    if (!token) return null
    const hasher = new Bun.CryptoHasher('sha256')
    hasher.update(token)
    return hasher.digest('hex')
  } catch {
    return null
  }
}
