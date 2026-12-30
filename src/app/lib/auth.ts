import { getContext } from '#context'
import {
  RecordId,
  SESSION_COOKIE_NAME,
  getSession,
  hasAuthToken,
  idStr,
  surql,
  surrealSignIn,
  surrealSignUp
} from '#database'

export { SESSION_COOKIE_NAME }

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
  if (typeof value === 'string') {
    return value
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value > 1e12 ? value : value * 1000).toISOString()
  }
  return String(value)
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
    city: String(row.city ?? ''),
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

export function isAdmin(user: AuthUser | null | undefined): boolean {
  return Boolean(user && user.is_admin && user.status === 'active')
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser()
  return isAdmin(user) ? user : null
}

function isHttpsRequest(): boolean {
  const ctx = getContext()
  return (
    ctx.request.headers.get('x-forwarded-proto') === 'https' ||
    ctx.request.url.startsWith('https://')
  )
}

export function setSessionCookie(
  token: string,
  maxAgeSeconds: number = SESSION_TTL_SECONDS
): void {
  const context = getContext()
  const secure = isHttpsRequest() ? '; Secure' : ''
  context.authToken = token
  context.authInvalid = false
  context.headers.append(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax; HttpOnly${secure}`
  )
}

export function clearSessionCookie(): void {
  const context = getContext()
  const secure = isHttpsRequest() ? '; Secure' : ''
  context.authToken = undefined
  context.headers.append(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly${secure}`
  )
}

export async function destroySession(): Promise<void> {
  const db = await getSession()
  if (hasAuthToken()) {
    await db
      .query(surql`UPDATE $auth.id SET online = false, last_seen_at = time::now()`)
      .collect()
      .catch(() => {})
  }
  clearSessionCookie()
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!hasAuthToken()) {
    return null
  }
  const db = await getSession()
  if (!hasAuthToken()) {
    return null
  }
  const [rows] = await db
    .query<[Record<string, unknown>[]]>(surql`
      SELECT
        id, email, name, handle, role, avatar, banner, bio, location, city, tz,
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
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<(AuthUser & { token: string }) | null> {
  let token: string
  try {
    token = await surrealSignIn({ email, password })
  } catch {
    return null
  }

  setSessionCookie(token, SESSION_TTL_SECONDS)
  const ctx = getContext()
  if (ctx.dbSession) {
    await ctx.dbSession.closeSession().catch(() => {})
    ctx.dbSession = undefined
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
  return { ...normalizeUser(row), token }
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

  let token: string
  try {
    token = await surrealSignUp({
      id: rawHandle,
      email,
      password: input.password,
      name,
      handle,
      inviteCode: inviteCode || undefined
    })
  } catch (cause) {
    const msg = cause instanceof Error ? cause.message : ''
    if (msg.toLowerCase().includes('already contains') || msg.toLowerCase().includes('unique')) {
      return { error: 'An account with that email or handle already exists.' }
    }
    if (
      msg.includes('Registration') ||
      msg.includes('invite') ||
      msg.includes('Password') ||
      msg.includes('email') ||
      msg.includes('name')
    ) {
      return { error: msg }
    }
    return { error: 'Could not create account. Please try again.' }
  }

  setSessionCookie(token, SESSION_TTL_SECONDS)
  const ctx = getContext()
  if (ctx.dbSession) {
    await ctx.dbSession.closeSession().catch(() => {})
    ctx.dbSession = undefined
  }
  const user = await getCurrentUser()
  if (!user) {
    return { error: 'Could not load newly created account.' }
  }
  return { user, token }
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
  const [ft, fr, sp, bp, ev, ml, wp] = await db
    .query<
      [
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
    activeSessions: 1
  }
}

export async function revokeOtherSessions(userId: string): Promise<void> {
  const uid = new RecordId('user', idStr(userId))
  const db = await getSession()
  await db
    .query(surql`UPDATE ${uid} SET token_version += 1`)
    .collect()
}

export async function updateUserPassword(
  _userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { error: string }> {
  const db = await getSession()
  try {
    await db
      .query(surql`RETURN fn::change_password(${currentPassword}, ${newPassword})`)
      .collect()
    return { ok: true }
  } catch (cause) {
    const msg = cause instanceof Error ? cause.message : ''
    return { error: msg || 'Could not update password.' }
  }
}
