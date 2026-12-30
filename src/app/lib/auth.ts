import { getContext } from '#context'
import {
  asRoot,
  rawId,
  recordId,
  surql,
  surqlOne,
  surrealSignIn,
  surrealSignUp,
  withSurrealAuth
} from '#database'

export const SESSION_COOKIE_NAME = '_dforum_token'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days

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
  city: string
  tz: string
  joined: string
  website: string | null
  online: number
  presence: string
  mood: string
  illustrated: number
  show_in_directory: number
  show_city: number
  auto_veil_spoilers: number
  read_receipts: number
  notify_mentions: number
  notify_events: number
  notify_wiki: number
  is_admin: number
  status: string
  last_seen_at: number | null
}

function normalizeUser(row: Record<string, unknown>): AuthUser {
  return {
    id: rawId(row.id),
    email: String(row.email ?? ''),
    name: String(row.name ?? ''),
    handle: String(row.handle ?? ''),
    role: String(row.role ?? 'Member'),
    avatar: String(row.avatar ?? ''),
    banner: String(row.banner ?? ''),
    bio: String(row.bio ?? ''),
    location: String(row.location ?? ''),
    city: String(row.city ?? ''),
    tz: String(row.tz ?? 'UTC'),
    joined: String(row.joined ?? ''),
    website: row.website ? String(row.website) : null,
    online: row.online ? 1 : 0,
    presence: String(row.presence ?? 'Active'),
    mood: String(row.mood ?? ''),
    illustrated: row.illustrated === false || row.illustrated === 0 ? 0 : 1,
    show_in_directory:
      row.show_in_directory === false || row.show_in_directory === 0 ? 0 : 1,
    show_city: row.show_city === false || row.show_city === 0 ? 0 : 1,
    auto_veil_spoilers:
      row.auto_veil_spoilers === false || row.auto_veil_spoilers === 0 ? 0 : 1,
    read_receipts:
      row.read_receipts === false || row.read_receipts === 0 ? 0 : 1,
    notify_mentions:
      row.notify_mentions === false || row.notify_mentions === 0 ? 0 : 1,
    notify_events:
      row.notify_events === false || row.notify_events === 0 ? 0 : 1,
    notify_wiki:
      row.notify_wiki === false || row.notify_wiki === 0 ? 0 : 1,
    is_admin: row.is_admin === true || row.is_admin === 1 ? 1 : 0,
    status: String(row.status ?? 'active'),
    last_seen_at:
      typeof row.last_seen_at === 'number' ? row.last_seen_at : null
  }
}

export function isAdmin(user: AuthUser | null | undefined): boolean {
  return Boolean(
    user && user.is_admin === 1 && user.status === 'active'
  )
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser()
  return isAdmin(user) ? user : null
}

function readCookie(name: string): string | undefined {
  const cookieHeader = getContext().request.headers.get('cookie')
  if (!cookieHeader) {
    return undefined
  }
  return new Bun.CookieMap(cookieHeader).get(name) ?? undefined
}

export function getAuthToken(): string | undefined {
  return readCookie(SESSION_COOKIE_NAME)
}

export function setSessionCookie(
  token: string,
  maxAgeSeconds: number = SESSION_TTL_SECONDS
): void {
  const context = getContext()
  const secure =
    new URL(context.request.url).protocol === 'https:'
      ? '; Secure'
      : ''
  context.headers.append(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax; HttpOnly${secure}`
  )
}

export function clearSessionCookie(): void {
  const context = getContext()
  const secure =
    new URL(context.request.url).protocol === 'https:'
      ? '; Secure'
      : ''
  context.headers.append(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly${secure}`
  )
}

/**
 * Run a callback authenticated as the current SurrealDB record user so
 * table/edge PERMISSIONS are enforced natively by SurrealDB.
 */
export function runAsCurrentUser<T>(fn: () => T): T {
  const token = getAuthToken()
  if (token) {
    return withSurrealAuth({ token }, fn)
  }
  return fn()
}

export async function destroySession(): Promise<void> {
  clearSessionCookie()
}

export async function createSession(tokenOrUserId: string): Promise<string> {
  // When called with a SurrealDB JWT token from signIn/signUp, persist it directly.
  if (tokenOrUserId.includes('.')) {
    setSessionCookie(tokenOrUserId, SESSION_TTL_SECONDS)
    return tokenOrUserId
  }
  return tokenOrUserId
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = getAuthToken()
  if (!token) {
    return null
  }

  const [row, error] = await withSurrealAuth({ token }, () =>
    surqlOne<Record<string, unknown>>`SELECT * OMIT password_hash FROM $auth`
  )
  if (error || !row || !row.id) {
    return null
  }
  const user = normalizeUser(row)
  return user.status === 'active' ? user : null
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<(AuthUser & { token: string }) | null> {
  const [token, authErr] = await surrealSignIn({ email, password })
  if (authErr || !token) {
    return null
  }

  const [row, err] = await withSurrealAuth({ token }, () =>
    surqlOne<Record<string, unknown>>`SELECT * OMIT password_hash FROM $auth`
  )
  if (err || !row || !row.id) {
    return null
  }

  const now = Math.floor(Date.now() / 1000)
  const rid = recordId('user', rawId(row.id))
  await asRoot(() =>
    surql`UPDATE type::record(${rid}) SET last_seen_at = ${now}, online = true`
  )

  setSessionCookie(token, SESSION_TTL_SECONDS)
  return { ...normalizeUser(row), last_seen_at: now, online: 1, token }
}

async function readSettingMap(
  keys: readonly string[]
): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (keys.length === 0) {
    return map
  }
  const [rows, err] = await asRoot(() =>
    surql<{ key: string; value: string }>`SELECT key, value FROM admin_setting`
  )
  if (err || !rows) {
    return map
  }
  for (const row of rows) {
    if (keys.includes(row.key)) {
      map.set(row.key, row.value)
    }
  }
  return map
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

  const settings = await readSettingMap([
    'allow_registration',
    'require_invite_code',
    'default_role',
    'default_timezone',
    'min_password_length',
    'maintenance_mode'
  ])
  const maintenanceMode = settings.get('maintenance_mode') === 'true'
  const allowRegistration = settings.get('allow_registration') !== 'false'
  const requireInvite = settings.get('require_invite_code') === 'true'
  const defaultRole = settings.get('default_role') || 'Member'
  const defaultTz = settings.get('default_timezone') || 'UTC'
  const minPasswordLen = Math.max(
    6,
    Math.min(64, Number(settings.get('min_password_length') ?? 8) || 8)
  )

  if (maintenanceMode) {
    return {
      error: 'Registration is paused while maintenance is in progress.'
    }
  }
  if (!allowRegistration) {
    return { error: 'New account registration is currently closed.' }
  }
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
  if (input.password.length < minPasswordLen) {
    return {
      error: `Password must be at least ${minPasswordLen} characters.`
    }
  }

  const now = Math.floor(Date.now() / 1000)
  let matchedInviteId: string | null = null
  let assignedRole = defaultRole

  if (requireInvite || inviteCode) {
    if (!inviteCode) {
      return { error: 'An invite code is required to join right now.' }
    }
    const [inv] = await asRoot(() =>
      surqlOne<{
        id: string
        email: string | null
        role: string
        max_uses: number
        uses: number
        expires_at: number | null
        revoked_at: number | null
      }>`SELECT * FROM admin_invite WHERE string::uppercase(code) = ${inviteCode} LIMIT 1`
    )
    if (!inv || inv.revoked_at !== null) {
      return { error: 'That invite code is invalid or revoked.' }
    }
    if (inv.expires_at !== null && inv.expires_at <= now) {
      return { error: 'That invite code has expired.' }
    }
    if (inv.uses >= inv.max_uses) {
      return { error: 'That invite code has already reached its usage limit.' }
    }
    if (inv.email && inv.email.toLowerCase() !== email) {
      return {
        error: 'That invite code is restricted to a different email.'
      }
    }
    matchedInviteId = rawId(inv.id)
    assignedRole = inv.role || defaultRole
  }

  const [existing] = await asRoot(() =>
    surqlOne<{ id: string }>`
      SELECT id FROM user
      WHERE string::lowercase(email) = ${email} OR string::lowercase(handle) = ${handle}
      LIMIT 1
    `
  )
  if (existing) {
    return {
      error: 'An account with that email or handle already exists.'
    }
  }

  const [token, signUpErr] = await surrealSignUp({
    id: rawHandle,
    email,
    password: input.password,
    name,
    handle,
    role: assignedRole,
    tz: defaultTz
  })
  if (signUpErr || !token) {
    return { error: 'Could not create account. Please try again.' }
  }

  if (matchedInviteId) {
    const invRid = recordId('admin_invite', matchedInviteId)
    await asRoot(() =>
      surql`UPDATE type::record(${invRid}) SET uses += 1`
    )
  }

  const [row] = await withSurrealAuth({ token }, () =>
    surqlOne<Record<string, unknown>>`SELECT * OMIT password_hash FROM $auth`
  )
  if (!row) {
    return { error: 'Could not load newly created account.' }
  }

  setSessionCookie(token, SESSION_TTL_SECONDS)
  return { user: normalizeUser(row), token }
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
  const uid = recordId('user', userId)
  const [counts] = await asRoot(() =>
    surqlOne<{
      forumThreads: number
      forumReplies: number
      socialPosts: number
      blogPosts: number
      eventsHosted: number
      marketplaceListings: number
      wikiPages: number
    }>`
      SELECT
        count(->authored->forum_thread) AS forumThreads,
        count(->authored->forum_reply) AS forumReplies,
        count(->authored->social_post) AS socialPosts,
        count(->authored->blog_post) AS blogPosts,
        count(->hosted->event) AS eventsHosted,
        count(SELECT id FROM marketplace_listing WHERE seller = $parent.id) AS marketplaceListings,
        count(->edited->wiki_page) AS wikiPages
      FROM type::record(${uid})
    `
  )

  return {
    forumThreads: Number(counts?.forumThreads ?? 0),
    forumReplies: Number(counts?.forumReplies ?? 0),
    socialPosts: Number(counts?.socialPosts ?? 0),
    blogPosts: Number(counts?.blogPosts ?? 0),
    eventsHosted: Number(counts?.eventsHosted ?? 0),
    marketplaceListings: Number(counts?.marketplaceListings ?? 0),
    wikiPages: Number(counts?.wikiPages ?? 0),
    activeSessions: 1
  }
}

export async function revokeOtherSessions(_userId: string): Promise<void> {
  // SurrealDB handles stateless JWT token sessions; rotation happens on re-auth.
}

export async function updateUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { error: string }> {
  const settings = await readSettingMap(['min_password_length'])
  const minPasswordLen = Math.max(
    6,
    Math.min(64, Number(settings.get('min_password_length') ?? 8) || 8)
  )
  if (newPassword.length < minPasswordLen) {
    return {
      error: `New password must be at least ${minPasswordLen} characters.`
    }
  }

  const uid = recordId('user', userId)
  const [row, err] = await asRoot(() =>
    surqlOne<{ email: string }>`SELECT email FROM type::record(${uid})`
  )
  if (err || !row?.email) {
    return { error: 'Account not found.' }
  }

  const [, signInErr] = await surrealSignIn({
    email: row.email,
    password: currentPassword
  })
  if (signInErr) {
    return { error: 'Current password is incorrect.' }
  }

  const [, updateErr] = await asRoot(() =>
    surql`UPDATE type::record(${uid}) SET password_hash = crypto::argon2::generate(${newPassword})`
  )
  if (updateErr) {
    return { error: 'Could not update password.' }
  }
  return { ok: true }
}
