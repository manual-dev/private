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
import { systemSetUserPassword } from '../../framework/system-db.ts'
import { getWorkspaceConfig } from './workspace.ts'

export { SESSION_COOKIE_NAME }

const DEFAULT_SESSION_TTL_DAYS = 30
const DEFAULT_MAX_SESSIONS = 5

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

function toIso(value: unknown): string | null {
  if (!value) {
    return null
  }
  if (value instanceof Date) {
    return value.toISOString()
  }
  return String(value)
}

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

function normalizeUser(row: Record<string, unknown>): AuthUser {
  return {
    id: idStr(row.id),
    email: String(row.email ?? ''),
    name: String(row.name ?? ''),
    handle: String(row.handle ?? ''),
    role: String(row.role ?? 'Member'),
    avatar: String(row.avatar ?? ''),
    banner: String(row.banner ?? ''),
    bio: String(row.bio ?? ''),
    location: String(row.location ?? ''),
    tz: String(row.tz ?? 'UTC'),
    joined: String(row.joined ?? ''),
    website: row.website ? String(row.website) : null,
    online: Boolean(row.online),
    presence: String(row.presence ?? 'Active'),
    mood: String(row.mood ?? ''),
    illustrated: row.illustrated !== false,
    show_in_directory: row.show_in_directory !== false,
    show_city: row.show_city !== false,
    auto_veil_spoilers: row.auto_veil_spoilers !== false,
    read_receipts: row.read_receipts !== false,
    notify_mentions: row.notify_mentions !== false,
    notify_events: row.notify_events !== false,
    notify_wiki: row.notify_wiki !== false,
    is_admin: Boolean(row.is_admin),
    status: String(row.status ?? 'active'),
    last_seen_at: toIso(row.last_seen_at)
  }
}

function sessionLabelFromRequest(): string {
  try {
    const ua = getContext().request.headers.get('user-agent') ?? ''
    if (!ua) return 'Web session'
    const browser = ua.includes('Edg/')
      ? 'Edge'
      : ua.includes('Chrome/')
        ? 'Chrome'
        : ua.includes('Firefox/')
          ? 'Firefox'
          : ua.includes('Safari/')
            ? 'Safari'
            : 'Browser'
    const os = ua.includes('Mac OS')
      ? 'macOS'
      : ua.includes('Windows')
        ? 'Windows'
        : ua.includes('Linux')
          ? 'Linux'
          : ua.includes('iPhone') || ua.includes('iPad')
            ? 'iOS'
            : ua.includes('Android')
              ? 'Android'
              : 'Web'
    return `${browser} on ${os}`
  } catch {
    return 'Web session'
  }
}

async function registerAuthSession(
  token: string,
  userId: string,
  tokenVersion: number
): Promise<number> {
  const { config } = await getWorkspaceConfig()
  const ttlDays = Math.max(
    1,
    Math.min(365, config.session_ttl_days || DEFAULT_SESSION_TTL_DAYS)
  )
  const maxSessions = Math.max(
    1,
    Math.min(50, config.max_sessions_per_user || DEFAULT_MAX_SESSIONS)
  )
  const ttlSeconds = ttlDays * 86400
  const jti = extractTokenJti(token)
  if (!jti) {
    return ttlSeconds
  }

  const uid = new RecordId('user', idStr(userId))
  const db = await getSession()
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000)
  const label = sessionLabelFromRequest()

  await db
    .query(surql`
      CREATE auth_session CONTENT {
        user: ${uid},
        jti: ${jti},
        token_version: ${tokenVersion},
        label: ${label},
        expires_at: ${expiresAt},
        revoked_at: NONE
      }
    `)
    .collect()

  // Enforce max_sessions_per_user by soft-revoking oldest active sessions.
  const [activeRows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM auth_session
      WHERE user = ${uid} AND revoked_at = NONE AND expires_at > time::now()
      ORDER BY created_at DESC
    `)
    .collect()
  if (activeRows && activeRows.length > maxSessions) {
    const excessIds = activeRows.slice(maxSessions).map((r) => r.id)
    await db
      .query(surql`
        UPDATE auth_session SET revoked_at = time::now()
        WHERE id IN ${excessIds}
      `)
      .collect()
  }

  return ttlSeconds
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
      .query<[Record<string, unknown>[]]>(surql`
        SELECT
          id, email, name, handle, role, avatar, banner, bio, location, tz,
          joined, website, online, presence, mood, illustrated, show_in_directory,
          show_city, auto_veil_spoilers, read_receipts, notify_mentions,
          notify_events, notify_wiki, is_admin, status, last_seen_at
        FROM $auth
      `)
      .collect()
    const row = rows?.[0]
    if (!row || !row.id) {
      return null
    }
    const user = normalizeUser(row)
    return user.status === 'active' ? user : null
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
    .query<[Record<string, unknown>[]]>(surql`
      UPDATE $auth.id SET last_seen_at = time::now(), online = true RETURN AFTER
    `)
    .collect()
  const row = rows?.[0]
  if (!row || !row.id) {
    clearSessionCookie()
    return null
  }
  const user = normalizeUser(row)
  const tokenVersion = Number(row.token_version ?? 1)
  const ctx = getContext()
  ctx.authToken = result.token
  ctx.authInvalid = false
  const ttlSeconds = await registerAuthSession(result.token, user.id, tokenVersion)
  setSessionCookie(result.token, ttlSeconds)
  ctx.currentUserPromise = Promise.resolve(user)
  return { ...user, token: result.token }
}

export async function registerUser(input: {
  email: string
  password: string
  name: string
  handle: string
  inviteCode?: string
}): Promise<{ user: AuthUser; token: string } | { error: string }> {
  const email = input.email.trim().toLowerCase()
  const name = input.name.trim()
  const rawHandle = input.handle
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
  const handle = `@${rawHandle}`
  const inviteCode = (input.inviteCode ?? '').trim().toUpperCase()

  if (!email || !email.includes('@')) {
    return { error: 'Please enter a valid email address.' }
  }
  if (!name) {
    return { error: 'Please enter your name.' }
  }
  if (!rawHandle || !/^[a-z0-9_.-]{2,32}$/.test(rawHandle)) {
    return {
      error: 'Handle must be 2–32 characters (letters, numbers, _, ., or -).'
    }
  }

  let result: { token: string }
  try {
    result = await surrealSignUp(
      {
        id: rawHandle,
        email,
        password: input.password,
        name,
        handle,
        inviteCode: inviteCode || undefined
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
  const ttlSeconds = await registerAuthSession(result.token, user.id, 1)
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
  const db = await getSession()
  const [ft, fr, sp, bp, ev, ml, wp, sess] = await db
    .query<
      [
        { c: number }[],
        { c: number }[],
        { c: number }[],
        { c: number }[],
        { c: number }[],
        { c: number }[],
        { c: number }[],
        { c: number }[]
      ]
    >(surql`
      SELECT count() AS c FROM forum_thread WHERE author = ${uid} GROUP ALL;
      SELECT count() AS c FROM forum_reply WHERE author = ${uid} GROUP ALL;
      SELECT count() AS c FROM social_post WHERE author = ${uid} GROUP ALL;
      SELECT count() AS c FROM blog_post WHERE author = ${uid} GROUP ALL;
      SELECT count() AS c FROM event WHERE host = ${uid} GROUP ALL;
      SELECT count() AS c FROM marketplace_listing WHERE seller = ${uid} GROUP ALL;
      SELECT count() AS c FROM wiki_page WHERE author = ${uid} GROUP ALL;
      SELECT count() AS c FROM auth_session WHERE user = ${uid} AND revoked_at = NONE AND expires_at > time::now() GROUP ALL;
    `)
    .collect()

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

export async function revokeOtherSessions(userId: string): Promise<number> {
  const uid = new RecordId('user', idStr(userId))
  const currentJti = getCurrentSessionJti() ?? ''
  const db = await getSession()
  const [revoked] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      UPDATE auth_session SET revoked_at = time::now()
      WHERE user = ${uid}
        AND revoked_at = NONE
        AND (${currentJti} = '' OR jti != ${currentJti})
      RETURN id
    `)
    .collect()
  return revoked?.length ?? 0
}

export async function updateUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { error: string }> {
  const user = await getCurrentUser()
  if (!user || user.id !== idStr(userId)) {
    return { error: 'Authentication required.' }
  }
  const { config } = await getWorkspaceConfig()
  const minLen = Math.max(6, Math.min(64, config.min_password_length || 8))
  if (newPassword.length < minLen) {
    return { error: `New password must be at least ${minLen} characters.` }
  }

  // Re-verify current password without ever exposing password_hash to user sessions.
  try {
    await surrealSignIn({ email: user.email, password: currentPassword })
  } catch {
    return { error: 'Current password is incorrect.' }
  }

  try {
    await systemSetUserPassword(user.id, newPassword, {
      bumpTokenVersion: true
    })
  } catch {
    return { error: 'Could not update password.' }
  }

  // Issue a fresh session for the caller so they remain signed in on the new token_version.
  const fresh = await authenticateUser(user.email, newPassword)
  if (!fresh) {
    clearSessionCookie()
    return { error: 'Password updated. Please sign in again.' }
  }
  return { ok: true }
}
