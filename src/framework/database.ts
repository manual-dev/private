import { clearCookie, requests } from './context.ts'

import {
  AlreadyExistsError,
  AuthenticationError,
  ConnectionUnavailableError,
  InvalidSessionError,
  NotAllowedError,
  NotFoundError,
  RecordId,
  SchemaValidationError,
  StringRecordId,
  Surreal,
  SurrealError,
  SurrealSession,
  Table,
  ThrownError,
  ValidationError,
  raw,
  surql
} from 'surrealdb'

export {
  AlreadyExistsError,
  AuthenticationError,
  ConnectionUnavailableError,
  InvalidSessionError,
  NotAllowedError,
  NotFoundError,
  RecordId,
  SchemaValidationError,
  StringRecordId,
  Surreal,
  SurrealError,
  SurrealSession,
  Table,
  ThrownError,
  ValidationError,
  raw,
  surql
}

export const SESSION_COOKIE_NAME = 'session_token'

const trailingSlashPattern = /\/+$/
const httpSchemePattern = /^http(s?):\/\//i
const wsSchemePattern = /^ws(s?):\/\//i

function toWsRpcUrl(url: string): string {
  const trimmed = url.replace(trailingSlashPattern, '')
  let ws = trimmed
  if (httpSchemePattern.test(trimmed)) {
    ws = trimmed.replace(httpSchemePattern, 'ws$1://')
  } else if (!wsSchemePattern.test(trimmed)) {
    ws = `ws://${trimmed}`
  }
  return ws.endsWith('/rpc') ? ws : `${ws}/rpc`
}

export function getSurrealConfig() {
  const url = (Bun.env.SURREAL_URL || 'http://127.0.0.1:8004').replace(
    trailingSlashPattern,
    ''
  )
  return {
    url,
    wsUrl: toWsRpcUrl(url),
    ns: Bun.env.SURREAL_NS || 'community',
    db: Bun.env.SURREAL_DB || 'main',
    user: Bun.env.SURREAL_USER || 'root',
    pass: Bun.env.SURREAL_PASS || 'root'
  }
}

/**
 * Extract the bare record key string for URLs and HTML attributes.
 */
export function idStr(value: unknown): string {
  if (value instanceof RecordId) {
    return typeof value.id === 'string' ? value.id : String(value.id)
  }
  if (typeof value !== 'string') {
    return ''
  }
  const colon = value.indexOf(':')
  const key = colon === -1 ? value : value.slice(colon + 1)
  if (
    (key.startsWith('`') && key.endsWith('`')) ||
    (key.startsWith('⟨') && key.endsWith('⟩'))
  ) {
    return key.slice(1, -1)
  }
  return key
}

export function isAuthRejection(error: unknown): boolean {
  if (
    error instanceof AuthenticationError ||
    error instanceof InvalidSessionError
  ) {
    return true
  }
  if (error instanceof ThrownError || error instanceof NotAllowedError) {
    const msg = error.message.toLowerCase()
    return (
      msg.includes('token') ||
      msg.includes('auth') ||
      msg.includes('session') ||
      msg.includes('account is not active')
    )
  }
  return false
}

/**
 * Toggle a user-owned graph edge ($auth.id -> edge -> target) in one query.
 */
export async function toggleEdge(
  edgeTable: 'bookmarked' | 'subscribes' | 'voted' | 'attends' | 'follows',
  target: RecordId,
  contentSql: string = '{}'
): Promise<boolean> {
  const db = await getSession()
  const [res] = await db
    .query<[boolean]>(
      surql`
        IF count(SELECT id FROM ${raw(edgeTable)} WHERE in = $auth.id AND out = ${target}) > 0 {
          DELETE ${raw(edgeTable)} WHERE in = $auth.id AND out = ${target};
          RETURN false;
        } ELSE {
          RELATE $auth.id->${raw(edgeTable)}->${target} CONTENT ${raw(contentSql)};
          RETURN true;
        };
      `
    )
    .collect()
  return Boolean(res)
}

let cachedKey = ''
let cachedClient: Surreal | undefined
let pendingConnect: Promise<Surreal> | undefined
let cachedGuest: SurrealSession | undefined
let pendingGuest: Promise<SurrealSession> | undefined

function configKey(cfg: ReturnType<typeof getSurrealConfig>): string {
  return `${cfg.wsUrl}|${cfg.ns}|${cfg.db}`
}

function invalidateConnection(target?: Surreal): void {
  if (target && cachedClient !== target) {
    return
  }
  cachedGuest = undefined
  pendingGuest = undefined
  cachedClient = undefined
  pendingConnect = undefined
  cachedKey = ''
}

export async function closeDb(): Promise<void> {
  const guest = cachedGuest
  const client = cachedClient
  cachedGuest = undefined
  pendingGuest = undefined
  cachedClient = undefined
  pendingConnect = undefined
  cachedKey = ''
  await guest?.closeSession().catch(() => {})
  await client?.close().catch(() => {})
}

/**
 * Returns the single process-owned WebSocket client with NO root credentials.
 */
export async function getDb(): Promise<Surreal> {
  const cfg = getSurrealConfig()
  const key = configKey(cfg)

  if (cachedClient && cachedKey === key) {
    if (cachedClient.isConnected) {
      return cachedClient
    }
    invalidateConnection(cachedClient)
  }
  if (pendingConnect && cachedKey === key) {
    return pendingConnect
  }
  if (cachedClient && cachedKey !== key) {
    await closeDb()
  }

  cachedKey = key
  const connectPromise = (async () => {
    const client = new Surreal()
    try {
      client.subscribe('disconnected', () => {
        cachedGuest = undefined
        pendingGuest = undefined
      })
      client.subscribe('error', () => {
        if (!client.isConnected) {
          invalidateConnection(client)
        }
      })
      await client.connect(cfg.wsUrl, {
        namespace: cfg.ns,
        database: cfg.db,
        reconnect: {
          enabled: true,
          attempts: 3,
          retryDelay: 200,
          retryDelayMax: 1000
        }
      })
      cachedClient = client
      return client
    } catch (cause) {
      await client.close().catch(() => {})
      if (cachedKey === key) {
        cachedKey = ''
      }
      throw cause
    } finally {
      if (pendingConnect === connectPromise) {
        pendingConnect = undefined
      }
    }
  })()

  pendingConnect = connectPromise
  return connectPromise
}

async function getGuestSession(): Promise<SurrealSession> {
  const cfg = getSurrealConfig()
  const key = configKey(cfg)
  if (cachedGuest && cachedKey === key && cachedClient?.isConnected) {
    return cachedGuest
  }
  if (pendingGuest && cachedKey === key) {
    return pendingGuest
  }
  const db = await getDb()
  const guestPromise = (async () => {
    const session = await db.newSession()
    try {
      await session.use({ namespace: cfg.ns, database: cfg.db })
      cachedGuest = session
      return session
    } catch (cause) {
      await session.closeSession().catch(() => {})
      throw cause
    }
  })()
  pendingGuest = guestPromise
  try {
    return await guestPromise
  } finally {
    if (pendingGuest === guestPromise) {
      pendingGuest = undefined
    }
  }
}

/**
 * Returns the current request's lazy multiplexed SurrealSession (authenticated
 * once from the request cookie), or the shared unauthenticated guest session.
 */
export async function getSession(): Promise<SurrealSession> {
  const ctx = requests.getStore()
  if (ctx?.dbSession) {
    return ctx.dbSession
  }
  if (ctx?.authToken && !ctx.authInvalid) {
    const cfg = getSurrealConfig()
    const db = await getDb()
    const session = await db.newSession()
    try {
      await session.use({ namespace: cfg.ns, database: cfg.db })
      await session.authenticate(ctx.authToken)
      ctx.dbSession = session
      return session
    } catch (cause) {
      await session.closeSession().catch(() => {})
      if (isAuthRejection(cause)) {
        ctx.authInvalid = true
        ctx.authToken = undefined
        clearCookie(ctx, SESSION_COOKIE_NAME, 'Lax')
        return getGuestSession()
      }
      throw cause
    }
  }
  return getGuestSession()
}

/**
 * Returns true if the current request carries a valid authenticated token.
 */
export function hasAuthToken(): boolean {
  const ctx = requests.getStore()
  return Boolean(ctx?.authToken && !ctx.authInvalid)
}

async function withAuthSession(
  run: (
    session: SurrealSession,
    cfg: ReturnType<typeof getSurrealConfig>
  ) => Promise<{ access?: string } | null | undefined>,
  attachToContext?: boolean
): Promise<{ token: string; session?: SurrealSession }> {
  const cfg = getSurrealConfig()
  const db = await getDb()
  const session = await db.newSession()
  try {
    await session.use({ namespace: cfg.ns, database: cfg.db })
    const tokens = await run(session, cfg)
    if (!tokens?.access) {
      throw new Error('Missing auth token from SurrealDB')
    }
    const ctx = attachToContext ? requests.getStore() : undefined
    if (ctx) {
      if (ctx.dbSession && ctx.dbSession !== session) {
        await ctx.dbSession.closeSession().catch(() => {})
      }
      ctx.dbSession = session
      return { token: tokens.access, session }
    }
    await session.closeSession().catch(() => {})
    return { token: tokens.access }
  } catch (cause) {
    await session.closeSession().catch(() => {})
    throw cause
  }
}

/**
 * Signs in on a fresh session and attaches it to the active request context
 * (when present) to avoid opening a second session for post-auth reads/writes.
 */
export async function surrealSignIn(
  credentials: { email: string; password: string },
  options: { attachToContext?: boolean } = {}
): Promise<{ token: string; session?: SurrealSession }> {
  return withAuthSession(
    (session, cfg) =>
      session.signin({
        namespace: cfg.ns,
        database: cfg.db,
        access: 'user',
        variables: {
          email: credentials.email.trim().toLowerCase(),
          pass: credentials.password
        }
      }),
    options.attachToContext
  )
}

/**
 * Signs up on a fresh session and attaches it to the active request context
 * (when present) to avoid double-session churn.
 */
export async function surrealSignUp(
  input: {
    id: string
    email: string
    password: string
    name: string
    handle: string
    inviteCode?: string
    tz?: string
    avatar?: string
  },
  options: { attachToContext?: boolean } = {}
): Promise<{ token: string; session?: SurrealSession }> {
  return withAuthSession(
    (session, cfg) =>
      session.signup({
        namespace: cfg.ns,
        database: cfg.db,
        access: 'user',
        variables: {
          id: input.id,
          email: input.email.trim().toLowerCase(),
          pass: input.password,
          name: input.name.trim(),
          handle: input.handle,
          invite_code: input.inviteCode?.trim().toUpperCase() || undefined,
          tz: input.tz ?? 'UTC',
          avatar:
            input.avatar ??
            `https://api.dicebear.com/11.x/notionists/svg?seed=${encodeURIComponent(input.name)}&backgroundColor=d8c3ab`
        }
      }),
    options.attachToContext
  )
}
