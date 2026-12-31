import { appendCookie, clearCookie, getContext } from '#context'
import {
  AlreadyExistsError,
  RecordId,
  SESSION_COOKIE_NAME,
  ThrownError,
  getSession,
  hasAuthToken,
  idStr,
  surql,
  surrealSignIn,
  surrealSignUp
} from '#database'
import { and, count, getOrm } from '#db'
import {
  systemCreateMember,
  systemSetUserPassword
} from '../../framework/system-db.ts'
import { getWorkspaceConfig } from './workspace.ts'

export { SESSION_COOKIE_NAME }

const DEFAULT_SESSION_TTL_DAYS = 30

export interface AuthUser {
  id: string
  email: string
  name: string
  handle: string
  role: string
  avatar: string
  banner: string
  bio: string
  location: string
  tz: string
  joined: string
  website: string | null
  online: boolean
  presence: string
  mood: string
  illustrated: boolean
  show_in_directory: boolean
  show_city: boolean
  auto_veil_spoilers: boolean
  read_receipts: boolean
  notify_mentions: boolean
  notify_events: boolean
  notify_wiki: boolean
  is_admin: boolean
  status: string
  last_seen_at: string | null
}

const USER_PROJECTION = `
  record::id(id) AS id, email, name, handle, role, avatar, banner, bio,
  location, tz, joined, website, online, presence, mood, illustrated,
  show_in_directory, show_city, auto_veil_spoilers, read_receipts,
  notify_mentions, notify_events, notify_wiki, is_admin, status, last_seen_at
`

export function extractTokenJti(token: string | undefined): string | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3 || !parts[1]) return null
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
    const payload = JSON.parse(atob(padded)) as { jti?: unknown }
    return typeof payload.jti === 'string' && payload.jti.length >= 8
      ? payload.jti
      : null
  } catch {
    return null
  }
}

export function getCurrentSessionJti(): string | null {
  try {
    return extractTokenJti(getContext().authToken)
  } catch {
    return null
  }
}

async function sessionMaxAgeSeconds(): Promise<number> {
  const { config } = await getWorkspaceConfig()
  const ttlDays = Math.max(
    1,
    Math.min(365, config.session_ttl_days || DEFAULT_SESSION_TTL_DAYS)
  )
  return ttlDays * 86400
}

export function isAdmin(user: AuthUser | null | undefined): boolean {
  return Boolean(user && user.is_admin && user.status === 'active')
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser()
  return isAdmin(user) ? user : null
}

export function invalidateCurrentUserCache(): void {
  try {
    getContext().currentUserPromise = undefined
  } catch {
    // outside request context
  }
}

export function setSessionCookie(
  token: string,
  maxAgeSeconds: number = DEFAULT_SESSION_TTL_DAYS * 86400
): void {
  const context = getContext()
  context.authToken = token
  context.authInvalid = false
  context.currentUserPromise = undefined
  appendCookie(context, SESSION_COOKIE_NAME, token, {
    maxAge: maxAgeSeconds,
    sameSite: 'Lax',
    httpOnly: true
  })
}

export function clearSessionCookie(): void {
  const context = getContext()
  context.authToken = undefined
  context.currentUserPromise = undefined
  clearCookie(context, SESSION_COOKIE_NAME, 'Lax')
}

export async function destroySession(): Promise<void> {
  const jti = getCurrentSessionJti()
  const db = await getSession()
  if (hasAuthToken()) {
    await db
      .query(
        jti
          ? surql`
              UPDATE auth_session SET revoked_at = time::now() WHERE jti = ${jti};
              UPDATE $auth.id SET online = false, last_seen_at = time::now();
            `
          : surql`
              UPDATE $auth.id SET online = false, last_seen_at = time::now();
            `
      )
      .collect()
      .catch(() => {})
  }
  clearSessionCookie()
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!hasAuthToken()) {
    return null
  }
  const ctx = getContext()
  if (ctx.currentUserPromise) {
    return ctx.currentUserPromise as Promise<AuthUser | null>
  }
  const promise = (async (): Promise<AuthUser | null> => {
    const db = await getSession()
    if (!hasAuthToken()) {
      return null
    }
    const [rows] = await db
      .query<[AuthUser[]]>(
        `SELECT ${USER_PROJECTION} FROM $auth WHERE status = 'active'`
      )
      .collect()
    return rows?.[0] ?? null
  })()
  ctx.currentUserPromise = promise
  return promise
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<(AuthUser & { token: string }) | null> {
  let result: { token: string }
  try {
    result = await surrealSignIn(
      { email, password },
      { attachToContext: true }
    )
  } catch {
    return null
  }

  const db = await getSession()
  const [rows] = await db
    .query<[AuthUser[]]>(
      `UPDATE $auth.id SET last_seen_at = time::now(), online = true RETURN ${USER_PROJECTION}`
    )
    .collect()
  const user = rows?.[0]
  if (!user) {
    clearSessionCookie()
    return null
  }
  const ttlSeconds = await sessionMaxAgeSeconds()
  setSessionCookie(result.token, ttlSeconds)
  getContext().currentUserPromise = Promise.resolve(user)
  return { ...user, token: result.token }
}

export async function registerUser(input: {
  email: string
  password: string
  name: string
  handle: string
  inviteCode?: string
}): Promise<{ user: AuthUser; token: string } | { error: string }> {
  const rawHandle = input.handle
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
  const handle = rawHandle ? `@${rawHandle}` : ''

  let result: { token: string }
  try {
    result = await surrealSignUp(
      {
        id: rawHandle,
        email: input.email,
        password: input.password,
        name: input.name,
        handle,
        inviteCode: input.inviteCode?.trim().toUpperCase() || undefined
      },
      { attachToContext: true }
    )
  } catch (cause) {
    if (cause instanceof AlreadyExistsError) {
      return { error: 'An account with that email or handle already exists.' }
    }
    if (cause instanceof ThrownError) {
      return { error: cause.message.replace(/^An error occurred:\s*/i, '') }
    }
    return { error: 'Could not create account. Please try again.' }
  }

  const ctx = getContext()
  ctx.authToken = result.token
  ctx.authInvalid = false
  ctx.currentUserPromise = undefined
  const user = await getCurrentUser()
  if (!user) {
    clearSessionCookie()
    return { error: 'Could not load newly created account.' }
  }
  const ttlSeconds = await sessionMaxAgeSeconds()
  setSessionCookie(result.token, ttlSeconds)
  ctx.currentUserPromise = Promise.resolve(user)
  return { user, token: result.token }
}

export interface UserActivity {
  forumThreads: number
  forumReplies: number
  socialPosts: number
  blogPosts: number
  eventsHosted: number
  marketplaceListings: number
  wikiPages: number
  activeSessions: number
}

export async function getUserActivity(
  userId: string
): Promise<UserActivity> {
  const uid = new RecordId('user', idStr(userId))
  const db = await getOrm()
  const now = new Date()
  const [ft, fr, sp, bp, ev, ml, wp, sess] = await db.batch(
    db.select('forum_thread').where((t) => t.author.eq(uid)).groupAll().return((t) => ({ c: count(t) })),
    db.select('forum_reply').where((t) => t.author.eq(uid)).groupAll().return((t) => ({ c: count(t) })),
    db.select('social_post').where((t) => t.author.eq(uid)).groupAll().return((t) => ({ c: count(t) })),
    db.select('blog_post').where((t) => t.author.eq(uid)).groupAll().return((t) => ({ c: count(t) })),
    db.select('event').where((t) => t.host.eq(uid)).groupAll().return((t) => ({ c: count(t) })),
    db.select('marketplace_listing').where((t) => t.seller.eq(uid)).groupAll().return((t) => ({ c: count(t) })),
    db.select('wiki_page').where((t) => t.author.eq(uid)).groupAll().return((t) => ({ c: count(t) })),
    db
      .select('auth_session')
      .where((s) =>
        and(
          s.user.eq(uid),
          s.revoked_at.eq(undefined),
          s.expires_at.gt(now)
        )
      )
      .groupAll()
      .return((s) => ({ c: count(s) }))
  )

  return {
    forumThreads: Number(ft?.[0]?.c ?? 0),
    forumReplies: Number(fr?.[0]?.c ?? 0),
    socialPosts: Number(sp?.[0]?.c ?? 0),
    blogPosts: Number(bp?.[0]?.c ?? 0),
    eventsHosted: Number(ev?.[0]?.c ?? 0),
    marketplaceListings: Number(ml?.[0]?.c ?? 0),
    wikiPages: Number(wp?.[0]?.c ?? 0),
    activeSessions: Number(sess?.[0]?.c ?? 0)
  }
}

export async function revokeOtherSessions(): Promise<number> {
  const user = await getCurrentUser()
  if (!user) return 0
  const uid = new RecordId('user', user.id)
  const currentJti = getCurrentSessionJti() ?? ''
  const db = await getOrm()
  const revoked = await db
    .update('auth_session')
    .where((s) =>
      currentJti
        ? and(s.user.eq(uid), s.revoked_at.eq(undefined), s.jti.ne(currentJti))
        : and(s.user.eq(uid), s.revoked_at.eq(undefined))
    )
    .set({ revoked_at: new Date() })
    .return((s) => ({ id: s.id }))
  return revoked.length
}

export async function updateUserPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { error: string }> {
  const user = await getCurrentUser()
  if (!user) {
    return { error: 'Authentication required.' }
  }

  try {
    await surrealSignIn({ email: user.email, password: currentPassword })
  } catch {
    return { error: 'Current password is incorrect.' }
  }

  try {
    await systemSetUserPassword(user.id, newPassword, {
      bumpTokenVersion: true
    })
  } catch (cause) {
    return {
      error:
        cause instanceof Error ? cause.message : 'Could not update password.'
    }
  }

  const fresh = await authenticateUser(user.email, newPassword)
  if (!fresh) {
    clearSessionCookie()
    return { error: 'Password updated. Please sign in again.' }
  }
  return { ok: true }
}

/**
 * Credential-layer wrappers so view modules never import system-db directly.
 */
export async function adminCreateMemberAccount(
  input: Parameters<typeof systemCreateMember>[0]
): Promise<void> {
  return systemCreateMember(input)
}

export async function adminResetMemberPassword(
  userId: string,
  newPassword: string,
  options?: { bumpTokenVersion?: boolean; keepJti?: string }
): Promise<void> {
  return systemSetUserPassword(userId, newPassword, options)
}
