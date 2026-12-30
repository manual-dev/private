import { AsyncLocalStorage } from 'node:async_hooks'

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

export function getSurrealConfig() {
  return {
    url: (Bun.env.SURREAL_URL || 'http://127.0.0.1:8000').replace(
      trailingSlashPattern,
      ''
    ),
    ns: Bun.env.SURREAL_NS || 'community',
    db: Bun.env.SURREAL_DB || 'main',
    user: Bun.env.SURREAL_USER || 'root',
    pass: Bun.env.SURREAL_PASS || 'root'
  }
}

function toError(cause: unknown): Error {
  if (cause instanceof Error) {
    return cause
  }
  return new Error(
    typeof cause === 'string' ? cause : JSON.stringify(cause)
  )
}

function rootAuthHeader(): string {
  const { user, pass } = getSurrealConfig()
  return `Basic ${btoa(`${user}:${pass}`)}`
}

function authHeaderFor(override?: AuthContext): string {
  const ctx = override ?? authStorage.getStore()
  if (ctx?.token && !ctx.asRoot) {
    return `Bearer ${ctx.token}`
  }
  return rootAuthHeader()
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

const tablePattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/

export class RecordRef {
  readonly table: string
  readonly id: string

  constructor(table: string, id: string) {
    if (!tablePattern.test(table)) {
      throw new Error(`Invalid SurrealDB table name: ${table}`)
    }
    this.table = table
    this.id = rawId(id)
  }

  toString(): string {
    if (tablePattern.test(this.id)) {
      return `${this.table}:${this.id}`
    }
    return `${this.table}:\`${this.id.replaceAll('`', '')}\``
  }

  toJSON(): string {
    return this.toString()
  }
}

/**
 * Normalize a SurrealDB record ID (e.g. `user:alice` or `user:\`alice-1\``)
 * to its plain key string (`alice` or `alice-1`).
 */
export function rawId(value: unknown): string {
  if (value instanceof RecordRef) {
    return value.id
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

/**
 * Build a safe SurrealQL record reference parameter.
 */
export function recordId(table: string, id: string): RecordRef {
  return new RecordRef(table, id)
}

function serializeParam(value: unknown): string {
  if (value instanceof RecordRef) {
    return `type::record(${JSON.stringify(value.table)}, ${JSON.stringify(value.id)})`
  }
  if (value === null || value === undefined) {
    return 'null'
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError('SurrealQL parameter must be a finite number')
    }
    return JSON.stringify(value)
  }
  if (Array.isArray(value)) {
    return `[${value.map(serializeParam).join(',')}]`
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value).filter(
      ([, v]) => v !== undefined
    )
    return `{${entries
      .map(([k, v]) => `${JSON.stringify(k)}:${serializeParam(v)}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

/**
 * Execute raw SurrealQL text (supports multiple semicolon-separated statements).
 */
export async function executeSurql<T = unknown>(
  query: string,
  authOverride?: AuthContext
): Promise<DbTuple<SurrealResponseEntry<T>[]>> {
  const { url, ns, db } = getSurrealConfig()
  try {
    const response = await fetch(`${url}/sql`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'text/plain',
        'Surreal-NS': ns,
        'Surreal-DB': db,
        Authorization: authHeaderFor(authOverride)
      },
      body: query
    })

    if (!response.ok) {
      const detail = await response.text()
      return [
        null,
        new Error(
          `SurrealDB HTTP ${response.status}${detail ? `: ${detail}` : ''}`
        )
      ]
    }

    const entries = (await response.json()) as SurrealResponseEntry<T>[]
    for (const entry of entries) {
      if (entry.status === 'ERR') {
        const msg =
          typeof entry.result === 'string'
            ? entry.result
            : entry.detail || 'SurrealQL query error'
        return [null, new Error(msg)]
      }
    }

    return [entries, null]
  } catch (cause) {
    return [null, toError(cause)]
  }
}

/**
 * Tagged template for parameterized SurrealQL queries.
 * Parameters are serialized as `LET $p0 = ...;` so values are never
 * interpolated directly into query syntax.
 */
export async function surql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<DbTuple<T[]>> {
  const lets: string[] = []
  let body = strings[0] ?? ''

  try {
    for (let i = 0; i < values.length; i++) {
      const paramName = `p${i}`
      lets.push(`LET $${paramName} = ${serializeParam(values[i])};`)
      body += `$${paramName}${strings[i + 1] ?? ''}`
    }
  } catch (cause) {
    return [null, toError(cause)]
  }

  const fullQuery = lets.length > 0 ? `${lets.join('\n')}\n${body}` : body
  const [entries, err] = await executeSurql<T[] | T>(fullQuery)
  if (err) {
    return [null, err]
  }

  const last = entries[entries.length - 1]
  const result = last?.result
  if (Array.isArray(result)) {
    return [result as T[], null]
  }
  if (result === null || result === undefined) {
    return [[], null]
  }
  return [[result as T], null]
}

/**
 * Execute a SurrealQL statement returning the single first record or null.
 */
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

/**
 * Authenticate a community member using SurrealDB's native RECORD access (`user`).
 * Returns the JWT token issued by SurrealDB.
 */
export async function surrealSignIn(credentials: {
  email: string
  password: string
}): Promise<DbTuple<string>> {
  const { url, ns, db } = getSurrealConfig()
  try {
    const response = await fetch(`${url}/signin`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ns,
        db,
        ac: 'user',
        email: credentials.email.trim().toLowerCase(),
        pass: credentials.password
      })
    })
    if (!response.ok) {
      const text = await response.text()
      return [null, new Error(text || 'Invalid email or password')]
    }
    const body = (await response.json()) as { token?: string }
    if (!body.token) {
      return [null, new Error('Missing auth token from SurrealDB')]
    }
    return [body.token, null]
  } catch (cause) {
    return [null, toError(cause)]
  }
}

/**
 * Register a community member using SurrealDB's native RECORD access (`user`).
 * Returns the JWT token issued by SurrealDB.
 */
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
  const { url, ns, db } = getSurrealConfig()
  try {
    const response = await fetch(`${url}/signup`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ns,
        db,
        ac: 'user',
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
      })
    })
    if (!response.ok) {
      const text = await response.text()
      return [null, new Error(text || 'Could not create account')]
    }
    const body = (await response.json()) as { token?: string }
    if (!body.token) {
      return [null, new Error('Missing auth token from SurrealDB')]
    }
    return [body.token, null]
  } catch (cause) {
    return [null, toError(cause)]
  }
}
