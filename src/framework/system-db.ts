import { getSurrealConfig, idStr } from './database.ts'

import { RecordId, Surreal, surql } from 'surrealdb'

let cachedKey = ''
let cachedClient: Surreal | undefined
let pendingConnect: Promise<Surreal> | undefined

/**
 * Root-authenticated client strictly for bootstrap, CLI scripts, seeds, and
 * locked credential writes (user.password_hash is NONE to all user sessions).
 * Never import this module from application views or client code.
 */
export async function getSystemDb(): Promise<Surreal> {
  const cfg = getSurrealConfig()
  const key = `${cfg.wsUrl}|${cfg.ns}|${cfg.db}|${cfg.user}`

  if (cachedClient && cachedKey === key && cachedClient.isConnected) {
    return cachedClient
  }
  if (pendingConnect && cachedKey === key) {
    return pendingConnect
  }
  if (cachedClient && cachedKey !== key) {
    await closeSystemDb()
  }

  cachedKey = key
  let connectPromise: Promise<Surreal> | undefined
  connectPromise = (async () => {
    const client = new Surreal()
    try {
      client.subscribe('disconnected', () => {
        if (cachedClient === client) {
          cachedClient = undefined
          cachedKey = ''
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
        },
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

export async function closeSystemDb(): Promise<void> {
  const prev = cachedClient
  cachedClient = undefined
  pendingConnect = undefined
  cachedKey = ''
  await prev?.close().catch(() => {})
}

/**
 * Narrow server-only helper for writing locked password_hash values and
 * optionally rotating token_version / revoking existing auth_session rows.
 */
export async function systemSetUserPassword(
  userId: string,
  newPassword: string,
  options: { bumpTokenVersion?: boolean; keepJti?: string } = {}
): Promise<void> {
  const cleanId = idStr(userId)
  if (!cleanId) {
    throw new Error('Missing user ID.')
  }
  const db = await getSystemDb()
  const [cfgRows] = await db
    .query<[{ min_password_length?: number }[]]>(surql`
      SELECT min_password_length FROM admin_config:main
    `)
    .collect()
  const minLen = Math.max(
    6,
    Math.min(64, Number(cfgRows?.[0]?.min_password_length ?? 8))
  )
  if (newPassword.length < minLen) {
    throw new Error(`New password must be at least ${minLen} characters.`)
  }
  const uid = new RecordId('user', cleanId)
  if (options.bumpTokenVersion) {
    await db
      .query(surql`
        UPDATE ${uid} SET
          password_hash = crypto::argon2::generate(${newPassword}),
          token_version += 1;
        UPDATE auth_session SET revoked_at = time::now()
          WHERE user = ${uid}
            AND revoked_at = NONE
            AND (${options.keepJti ?? ''} = '' OR jti != ${options.keepJti ?? ''});
      `)
      .collect()
    return
  }
  await db
    .query(surql`
      UPDATE ${uid} SET password_hash = crypto::argon2::generate(${newPassword});
    `)
    .collect()
}

/**
 * Narrow server-only helper for admin-initiated member creation while
 * user.password_hash remains locked to FOR select, create, update NONE.
 */
export async function systemCreateMember(input: {
  id: string
  email: string
  password: string
  name: string
  handle: string
  role: string
  tz: string
  avatar: string
  isAdmin: boolean
}): Promise<void> {
  const cleanId = idStr(input.id)
  if (!/^[a-z0-9_.-]{2,32}$/.test(cleanId)) {
    throw new Error(
      'Handle must be 2–32 characters (letters, numbers, _, ., or -).'
    )
  }
  const db = await getSystemDb()
  const [cfgRows] = await db
    .query<[{ min_password_length?: number }[]]>(surql`
      SELECT min_password_length FROM admin_config:main
    `)
    .collect()
  const minLen = Math.max(
    6,
    Math.min(64, Number(cfgRows?.[0]?.min_password_length ?? 8))
  )
  if (input.password.length < minLen) {
    throw new Error(`Password must be at least ${minLen} characters.`)
  }
  const uid = new RecordId('user', cleanId)
  await db
    .query(surql`
      CREATE ${uid} CONTENT {
        email: ${input.email.trim().toLowerCase()},
        password_hash: crypto::argon2::generate(${input.password}),
        name: ${input.name.trim()},
        handle: ${input.handle.trim().toLowerCase()},
        role: ${input.role},
        tz: ${input.tz},
        avatar: ${input.avatar},
        online: false,
        presence: 'Active',
        illustrated: true,
        verified: true,
        is_admin: ${input.isAdmin},
        status: 'active',
        token_version: 1,
        created_at: time::now(),
        last_seen_at: time::now()
      }
    `)
    .collect()
}
