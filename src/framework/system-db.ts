import { getSurrealConfig } from './database.ts'

import { Surreal } from 'surrealdb'

let cachedKey = ''
let cachedClient: Surreal | undefined
let pendingConnect: Promise<Surreal> | undefined

/**
 * Root-authenticated client strictly for bootstrap, CLI scripts, and seeds.
 * Never import this module from application views or request handlers.
 */
export async function getSystemDb(): Promise<Surreal> {
  const cfg = getSurrealConfig()
  const key = `${cfg.wsUrl}|${cfg.ns}|${cfg.db}|${cfg.user}`

  if (cachedClient && cachedKey === key) {
    return cachedClient
  }
  if (pendingConnect && cachedKey === key) {
    return pendingConnect
  }
  if (cachedClient && cachedKey !== key) {
    await closeSystemDb()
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

export async function closeSystemDb(): Promise<void> {
  const prev = cachedClient
  cachedClient = undefined
  pendingConnect = undefined
  cachedKey = ''
  await prev?.close().catch(() => {})
}
