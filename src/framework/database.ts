import { AsyncLocalStorage } from 'node:async_hooks'
import {
  RecordId,
  Surreal,
  jsonify,
  raw,
  surql as surrealTag
} from 'surrealdb'

import type { SurrealQueryable } from 'surrealdb'

export { RecordId, raw, surrealTag as boundSurql }

export type DbTuple<T> = [T, null] | [null, Error]

export interface SurrealResponseEntry<T = unknown> {
  result: T
  status: 'OK' | 'ERR'
  time: string
  detail?: string
}

export interface AuthContext {
  token?: string
  asRoot?: boolean
}

const authStorage = new AsyncLocalStorage<AuthContext>()
const trailingSlashPattern = /\/+$/
const httpSchemePattern = /^http(s?):\/\//i
const wsSchemePattern = /^ws(s?):\/\//i
const tablePattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/

export function getSurrealConfig() {
  const url = (Bun.env.SURREAL_URL || 'http://127.0.0.1:8000').replace(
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

function toError(cause: unknown): Error {
  if (cause instanceof Error) {
    return cause
  }
  return new Error(
    typeof cause === 'string' ? cause : JSON.stringify(cause)
  )
}

function isConnectionError(cause: unknown): boolean {
  if (!(cause instanceof Error)) {
    return false
  }
  const msg = cause.message.toLowerCase()
  return (
    msg.includes('connection') ||
    msg.includes('socket') ||
    msg.includes('closed') ||
    msg.includes('disconnected') ||
    msg.includes('econnrefused') ||
    msg.includes('timeout')
  )
}

let cachedKey = ''
let cachedClient: Surreal | undefined
let pendingConnect: Promise<Surreal> | undefined

function configKey(cfg: ReturnType<typeof getSurrealConfig>): string {
  return `${cfg.wsUrl}|${cfg.ns}|${cfg.db}|${cfg.user}`
}

async function resetClient(): Promise<void> {
  const prev = cachedClient
  cachedClient = undefined
  cachedKey = ''
  pendingConnect = undefined
  if (prev) {
    await prev.close().catch(() => {})
  }
}

export async function closeSurreal(): Promise<void> {
  await resetClient()
}

export async function getSurrealClient(): Promise<Surreal> {
  const cfg = getSurrealConfig()
  const key = configKey(cfg)

  if (cachedClient && cachedKey === key) {
    return cachedClient
  }

  if (pendingConnect && cachedKey === key) {
    return pendingConnect
  }

  if (cachedClient && cachedKey !== key) {
    await resetClient()
  }

  cachedKey = key
  const connectPromise = (async () => {
    const client = new Surreal()
    try {
      await client.connect(cfg.wsUrl, {
        namespace: cfg.ns,
        database: cfg.db,
        reconnect: false,
        authentication: {
          username: cfg.user,
          password: cfg.pass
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

async function runWithAuth<T>(
  authOverride: AuthContext | undefined,
  fn: (client: SurrealQueryable) => Promise<T>
): Promise<T> {
  const ctx = authOverride ?? authStorage.getStore()
  const db = await getSurrealClient()

  if (ctx?.token && !ctx.asRoot) {
    const cfg = getSurrealConfig()
    const session = await db.newSession()
    try {
      await session.use({ namespace: cfg.ns, database: cfg.db })
      await session.authenticate(ctx.token)
      return await fn(session)
    } finally {
      await session.closeSession().catch(() => {})
    }
  }

  return fn(db)
}

export function withSurrealAuth<T>(
  ctx: AuthContext,
  fn: () => T
): T {
  return authStorage.run(ctx, fn)
}

export function asRoot<T>(fn: () => T): T {
  return authStorage.run({ asRoot: true }, fn)
}

export function currentAuthToken(): string | undefined {
  return authStorage.getStore()?.token
}

export function rawId(value: unknown): string {
  if (value instanceof RecordId) {
    const key = value.id
    return typeof key === 'string' ? key : String(key)
  }
  if (typeof value !== 'string') {
    return ''
  }
  const colon = value.indexOf(':')
  const key = colon === -1 ? value : value.slice(colon + 1)
  if (key.startsWith('`') && key.endsWith('`')) {
    return key.slice(1, -1)
  }
  if (key.startsWith('⟨') && key.endsWith('⟩')) {
    return key.slice(1, -1)
  }
  return key
}

export function recordId(table: string, id: string): RecordId {
  if (!tablePattern.test(table)) {
    throw new Error(`Invalid SurrealDB table name: ${table}`)
  }
  return new RecordId(table, rawId(id))
}

function validateParam(value: unknown): unknown {
  if (value === undefined) {
    return null
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError('SurrealQL parameter must be a finite number')
    }
    return value
  }
  if (value instanceof RecordId) {
    return value
  }
  if (Array.isArray(value)) {
    return value.map(validateParam)
  }
  if (value !== null && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value)
    if (proto === Object.prototype || proto === null) {
      const out: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(value)) {
        if (v !== undefined) {
          out[k] = validateParam(v)
        }
      }
      return out
    }
  }
  return value
}

export async function executeSurql<T = unknown>(
  query: string,
  authOverride?: AuthContext
): Promise<DbTuple<SurrealResponseEntry<T>[]>> {
  try {
    const results = await runWithAuth(authOverride, (client) =>
      client.query(query).collect()
    )
    const entries: SurrealResponseEntry<T>[] = results.map((result) => ({
      result: jsonify(result) as T,
      status: 'OK',
      time: ''
    }))
    return [entries, null]
  } catch (cause) {
    if (isConnectionError(cause)) {
      await resetClient()
    }
    return [null, toError(cause)]
  }
}

export async function surqlBatch<T extends unknown[] = unknown[][]>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<DbTuple<T>> {
  let bound
  try {
    bound = surrealTag(strings, ...values.map(validateParam))
  } catch (cause) {
    return [null, toError(cause)]
  }

  try {
    const results = await runWithAuth(undefined, (client) =>
      client.query(bound).collect()
    )
    return [jsonify(results) as T, null]
  } catch (cause) {
    if (isConnectionError(cause)) {
      await resetClient()
    }
    return [null, toError(cause)]
  }
}

export async function surqlBatchParams<T extends unknown[] = unknown[][]>(
  query: string,
  params: Record<string, unknown> = {}
): Promise<DbTuple<T>> {
  let bindings: Record<string, unknown>
  try {
    bindings = validateParam(params) as Record<string, unknown>
  } catch (cause) {
    return [null, toError(cause)]
  }

  try {
    const results = await runWithAuth(undefined, (client) =>
      client.query(query, bindings).collect()
    )
    return [jsonify(results) as T, null]
  } catch (cause) {
    if (isConnectionError(cause)) {
      await resetClient()
    }
    return [null, toError(cause)]
  }
}

export async function surql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<DbTuple<T[]>> {
  const [results, err] = await surqlBatch(strings, ...values)
  if (err) {
    return [null, err]
  }

  const last = results[results.length - 1]
  if (Array.isArray(last)) {
    return [last as T[], null]
  }
  if (last === null || last === undefined) {
    return [[], null]
  }
  return [[last as T], null]
}

export async function surqlOne<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<DbTuple<T | null>> {
  const [rows, err] = await surql<T>(strings, ...values)
  if (err) {
    return [null, err]
  }
  return [rows[0] ?? null, null]
}

export async function surrealSignIn(credentials: {
  email: string
  password: string
}): Promise<DbTuple<string>> {
  const cfg = getSurrealConfig()
  try {
    const db = await getSurrealClient()
    const session = await db.newSession()
    try {
      await session.use({ namespace: cfg.ns, database: cfg.db })
      const tokens = await session.signin({
        namespace: cfg.ns,
        database: cfg.db,
        access: 'user',
        variables: {
          email: credentials.email.trim().toLowerCase(),
          pass: credentials.password
        }
      })
      if (!tokens?.access) {
        return [null, new Error('Missing auth token from SurrealDB')]
      }
      return [tokens.access, null]
    } finally {
      await session.closeSession().catch(() => {})
    }
  } catch (cause) {
    if (isConnectionError(cause)) {
      await resetClient()
    }
    return [null, toError(cause)]
  }
}

export async function surrealSignUp(input: {
  id: string
  email: string
  password: string
  name: string
  handle: string
  role?: string
  tz?: string
  avatar?: string
}): Promise<DbTuple<string>> {
  const cfg = getSurrealConfig()
  try {
    const db = await getSurrealClient()
    const session = await db.newSession()
    try {
      await session.use({ namespace: cfg.ns, database: cfg.db })
      const tokens = await session.signup({
        namespace: cfg.ns,
        database: cfg.db,
        access: 'user',
        variables: {
          id: input.id,
          email: input.email.trim().toLowerCase(),
          pass: input.password,
          name: input.name.trim(),
          handle: input.handle,
          role: input.role ?? 'Member',
          tz: input.tz ?? 'UTC',
          avatar:
            input.avatar ??
            `https://api.dicebear.com/11.x/notionists/svg?seed=${encodeURIComponent(input.name)}&backgroundColor=d8c3ab`
        }
      })
      if (!tokens?.access) {
        return [null, new Error('Missing auth token from SurrealDB')]
      }
      return [tokens.access, null]
    } finally {
      await session.closeSession().catch(() => {})
    }
  } catch (cause) {
    if (isConnectionError(cause)) {
      await resetClient()
    }
    return [null, toError(cause)]
  }
}
