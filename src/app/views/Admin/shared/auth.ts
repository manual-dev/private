import { getContext } from '#context'
import { surqlOne } from '#database'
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
  const [row] = await surqlOne<{ c: number }>`
    SELECT count() AS c FROM user WHERE is_admin = true AND status = 'active' GROUP ALL
  `
  return Number(row?.c ?? 0)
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
