import { getContext } from '#context'
import { sql } from '#database'

export const SESSION_COOKIE_NAME = '_dforum_session'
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

export function isAdmin(user: AuthUser | null | undefined): boolean {
  return Boolean(
    user && user.is_admin === 1 && user.status === 'active'
  )
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser()
  return isAdmin(user) ? user : null
}

async function readSettingMap(
  keys: readonly string[]
): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (keys.length === 0) {
    return map
  }
  const [rows, err] = await sql<{ key: string; value: string }>`
    SELECT key, value FROM admin_settings
  `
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

function readCookie(name: string): string | undefined {
  const cookieHeader = getContext().request.headers.get('cookie')
  if (!cookieHeader) {
    return undefined
  }
  return new Bun.CookieMap(cookieHeader).get(name) ?? undefined
}

function hashToken(token: string): string {
  const hasher = new Bun.CryptoHasher('sha256')
  hasher.update(token)
  return hasher.digest('hex')
}

function formatJoinedLabel(nowMs: number): string {
  return new Date(nowMs).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  })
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

export async function createSession(userId: string): Promise<string> {
  const settings = await readSettingMap([
    'session_ttl_days',
    'max_sessions_per_user'
  ])
  const ttlDays = Math.max(
    1,
    Math.min(
      365,
      Number(settings.get('session_ttl_days') ?? 30) || 30
    )
  )
  const maxSessions = Math.max(
    1,
    Math.min(
      100,
      Number(settings.get('max_sessions_per_user') ?? 10) || 10
    )
  )
  const ttlSeconds = Math.round(ttlDays * 86400)

  const token =
    crypto.randomUUID() + crypto.randomUUID().replaceAll('-', '')
  const sessionId = hashToken(token)
  const now = Math.floor(Date.now() / 1000)
  const expiresAt = now + ttlSeconds

  await sql`
    INSERT INTO sessions (id, user_id, created_at, expires_at)
    VALUES (${sessionId}, ${userId}, ${now}, ${expiresAt})
  `

  // Enforce per-member active session cap by pruning oldest sessions beyond limit
  await sql`
    DELETE FROM sessions
    WHERE user_id = ${userId}
      AND id NOT IN (
        SELECT id FROM sessions
        WHERE user_id = ${userId} AND expires_at > ${now}
        ORDER BY created_at DESC
        LIMIT ${maxSessions}
      )
  `

  setSessionCookie(token, ttlSeconds)
  return token
}

export async function destroySession(): Promise<void> {
  const token = readCookie(SESSION_COOKIE_NAME)
  if (token) {
    const sessionId = hashToken(token)
    await sql`DELETE FROM sessions WHERE id = ${sessionId}`
  }
  clearSessionCookie()
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = readCookie(SESSION_COOKIE_NAME)
  if (!token) {
    return null
  }

  const sessionId = hashToken(token)
  const now = Math.floor(Date.now() / 1000)
  const [rows, error] = await sql<AuthUser>`
    SELECT
      u.id, u.email, u.name, u.handle, u.role, u.avatar, u.banner, u.bio,
      u.location, u.city, u.tz, u.joined, u.website, u.online, u.presence,
      u.mood, u.illustrated, u.show_in_directory, u.show_city,
      u.auto_veil_spoilers, u.read_receipts, u.notify_mentions,
      u.notify_events, u.notify_wiki, u.is_admin, u.status, u.last_seen_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ${sessionId} AND s.expires_at > ${now} AND u.status = 'active'
    LIMIT 1
  `

  if (error || !rows[0]) {
    return null
  }

  return rows[0]
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<AuthUser | null> {
  const normalizedEmail = email.trim().toLowerCase()
  const [rows, error] = await sql<
    AuthUser & { password_hash: string }
  >`
    SELECT
      id, email, password_hash, name, handle, role, avatar, banner, bio,
      location, city, tz, joined, website, online, presence, mood, illustrated,
      show_in_directory, show_city, auto_veil_spoilers, read_receipts,
      notify_mentions, notify_events, notify_wiki, is_admin, status, last_seen_at
    FROM users
    WHERE lower(email) = ${normalizedEmail}
    LIMIT 1
  `
  const row = rows?.[0]

  if (error || !row || row.status !== 'active') {
    return null
  }

  const valid = await Bun.password.verify(password, row.password_hash)
  if (!valid) {
    return null
  }

  const now = Math.floor(Date.now() / 1000)
  await sql`UPDATE users SET last_seen_at = ${now}, online = 1 WHERE id = ${row.id}`

  const { password_hash: _ignored, ...user } = row
  return { ...user, last_seen_at: now, online: 1 }
}

export async function registerUser(input: {
  email: string
  password: string
  name: string
  handle: string
  inviteCode?: string
}): Promise<{ user: AuthUser } | { error: string }> {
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
  const allowRegistration =
    settings.get('allow_registration') !== 'false'
  const requireInvite = settings.get('require_invite_code') === 'true'
  const defaultRole = settings.get('default_role') || 'Member'
  const defaultTz = settings.get('default_timezone') || 'UTC'
  const minPasswordLen = Math.max(
    6,
    Math.min(
      64,
      Number(settings.get('min_password_length') ?? 8) || 8
    )
  )

  if (maintenanceMode) {
    return {
      error:
        'Registration is paused while maintenance is in progress.'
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
      error:
        'Handle must be 2–32 characters (letters, numbers, _, ., or -).'
    }
  }
  if (input.password.length < minPasswordLen) {
    return {
      error: `Password must be at least ${minPasswordLen} characters.`
    }
  }

  const nowMs = Date.now()
  const createdAt = Math.floor(nowMs / 1000)
  let matchedInviteId: string | null = null
  let assignedRole = defaultRole

  if (requireInvite || inviteCode) {
    if (!inviteCode) {
      return {
        error: 'An invite code is required to join right now.'
      }
    }
    const [invRows] = await sql<{
      id: string
      email: string | null
      role: string
      max_uses: number
      uses: number
      expires_at: number | null
      revoked_at: number | null
    }>`
      SELECT id, email, role, max_uses, uses, expires_at, revoked_at
      FROM admin_invites
      WHERE upper(code) = ${inviteCode}
      LIMIT 1
    `
    const inv = invRows?.[0]
    if (!inv || inv.revoked_at !== null) {
      return { error: 'That invite code is invalid or revoked.' }
    }
    if (inv.expires_at !== null && inv.expires_at <= createdAt) {
      return { error: 'That invite code has expired.' }
    }
    if (inv.uses >= inv.max_uses) {
      return {
        error: 'That invite code has already reached its usage limit.'
      }
    }
    if (inv.email && inv.email.toLowerCase() !== email) {
      return {
        error: 'That invite code is restricted to a different email.'
      }
    }
    matchedInviteId = inv.id
    assignedRole = inv.role || defaultRole
  }

  const [existingRows] = await sql<{ id: string }>`
    SELECT id FROM users WHERE lower(email) = ${email} OR lower(handle) = ${handle} LIMIT 1
  `

  if (existingRows?.[0]) {
    return {
      error: 'An account with that email or handle already exists.'
    }
  }

  const id = rawHandle
  const joined = formatJoinedLabel(nowMs)
  const passwordHash = await Bun.password.hash(input.password)
  const avatar = `https://api.dicebear.com/11.x/notionists/svg?seed=${encodeURIComponent(name)}&backgroundColor=d8c3ab`

  const [, insertError] = await sql`
    INSERT INTO users (
      id, email, password_hash, name, handle, role, tz, avatar, joined,
      online, presence, illustrated, created_at, last_seen_at, status, is_admin
    ) VALUES (
      ${id}, ${email}, ${passwordHash}, ${name}, ${handle}, ${assignedRole}, ${defaultTz}, ${avatar},
      ${joined}, 1, 'Active', 1, ${createdAt}, ${createdAt}, 'active', 0
    )
  `

  if (insertError) {
    return { error: 'Could not create account. Please try again.' }
  }

  if (matchedInviteId) {
    await sql`
      UPDATE admin_invites SET uses = uses + 1 WHERE id = ${matchedInviteId}
    `
  }

  const [userRows] = await sql<AuthUser>`
    SELECT
      id, email, name, handle, role, avatar, banner, bio,
      location, city, tz, joined, website, online, presence, mood, illustrated,
      show_in_directory, show_city, auto_veil_spoilers, read_receipts,
      notify_mentions, notify_events, notify_wiki, is_admin, status, last_seen_at
    FROM users
    WHERE id = ${id}
    LIMIT 1
  `
  const user = userRows?.[0]

  if (!user) {
    return { error: 'Could not load newly created account.' }
  }

  return { user }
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
  const [
    [forumThreads],
    [forumReplies],
    [socialPosts],
    [blogPosts],
    [eventsHosted],
    [marketplaceListings],
    [wikiPages],
    [activeSessions]
  ] = await Promise.all([
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM forum_threads WHERE author_id = ${userId}`,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM forum_replies WHERE author_id = ${userId}`,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM social_posts WHERE author_id = ${userId}`,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM blog_posts WHERE author_id = ${userId}`,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM events_items WHERE host_id = ${userId}`,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM marketplace_listings WHERE seller_id = ${userId}`,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM wiki_pages WHERE author_id = ${userId}`,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM sessions WHERE user_id = ${userId} AND expires_at > ${Math.floor(Date.now() / 1000)}`
  ])

  return {
    forumThreads: Number(forumThreads?.[0]?.c ?? 0),
    forumReplies: Number(forumReplies?.[0]?.c ?? 0),
    socialPosts: Number(socialPosts?.[0]?.c ?? 0),
    blogPosts: Number(blogPosts?.[0]?.c ?? 0),
    eventsHosted: Number(eventsHosted?.[0]?.c ?? 0),
    marketplaceListings: Number(marketplaceListings?.[0]?.c ?? 0),
    wikiPages: Number(wikiPages?.[0]?.c ?? 0),
    activeSessions: Number(activeSessions?.[0]?.c ?? 0)
  }
}

export async function revokeOtherSessions(
  userId: string
): Promise<void> {
  const token = readCookie(SESSION_COOKIE_NAME)
  if (!token) {
    await sql`DELETE FROM sessions WHERE user_id = ${userId}`
    return
  }
  const currentSessionId = hashToken(token)
  await sql`
    DELETE FROM sessions
    WHERE user_id = ${userId} AND id != ${currentSessionId}
  `
}

export async function updateUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { error: string }> {
  const settings = await readSettingMap(['min_password_length'])
  const minPasswordLen = Math.max(
    6,
    Math.min(
      64,
      Number(settings.get('min_password_length') ?? 8) || 8
    )
  )
  if (newPassword.length < minPasswordLen) {
    return {
      error: `New password must be at least ${minPasswordLen} characters.`
    }
  }

  const [rows, err] = await sql<{ password_hash: string }>`
    SELECT password_hash FROM users WHERE id = ${userId} LIMIT 1
  `
  const row = rows?.[0]
  if (err || !row) {
    return { error: 'Account not found.' }
  }

  const valid = await Bun.password.verify(
    currentPassword,
    row.password_hash
  )
  if (!valid) {
    return { error: 'Current password is incorrect.' }
  }

  const nextHash = await Bun.password.hash(newPassword)
  await sql`UPDATE users SET password_hash = ${nextHash} WHERE id = ${userId}`
  return { ok: true }
}
