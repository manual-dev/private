import { requests, setRequestInitializer } from '#context'
import { RecordId, getSession, idStr } from '#database'
import { schema } from '../tables.ts'

import { and, count, math, not, or, orm, time, type_ } from 'surqlize'

import type { Orm } from 'surqlize'
import type { UserRecord } from '../tables.ts'

export { and, count, idStr, math, not, or, RecordId, time, type_ }
export * from '../tables.ts'

export type AppOrm = Orm<[...typeof schema]>

function bindOrm(session: Awaited<ReturnType<typeof getSession>>): AppOrm {
  return orm(session, ...schema) as unknown as AppOrm
}

setRequestInitializer(async (ctx) => {
  ctx.db = bindOrm(await getSession())
})

function resolveRequestOrm(): AppOrm {
  const ctx = requests.getStore()
  if (!ctx) {
    throw new Error('Request db is only available during an active request.')
  }
  if (ctx.db) {
    return ctx.db as AppOrm
  }
  if (ctx.dbSession) {
    const bound = bindOrm(ctx.dbSession)
    ctx.db = bound
    return bound
  }
  throw new Error('Request db session has not been initialized yet.')
}

export const db: AppOrm = new Proxy({} as AppOrm, {
  get(_target, prop, receiver) {
    const instance = resolveRequestOrm()
    const value = Reflect.get(instance, prop, receiver)
    return typeof value === 'function' ? value.bind(instance) : value
  }
})

export type UserSummary = Omit<
  Pick<
    UserRecord,
    'id' | 'name' | 'handle' | 'role' | 'avatar' | 'online' | 'illustrated'
  >,
  'id'
> & { id: string }

export function toUserSummary(
  row: Pick<
    UserRecord,
    'id' | 'name' | 'handle' | 'role' | 'avatar' | 'online' | 'illustrated'
  >
): UserSummary {
  return {
    id: idStr(row.id),
    name: row.name,
    handle: row.handle,
    role: row.role,
    avatar: row.avatar,
    online: row.online,
    illustrated: row.illustrated
  }
}

export function buildUserMap(
  rows: Pick<
    UserRecord,
    'id' | 'name' | 'handle' | 'role' | 'avatar' | 'online' | 'illustrated'
  >[]
): Record<string, UserSummary> {
  const map: Record<string, UserSummary> = {}
  for (const row of rows) {
    const summary = toUserSummary(row)
    map[summary.id] = summary
  }
  return map
}

export type ToggleableEdge =
  | 'bookmarked'
  | 'subscribes'
  | 'voted'
  | 'attends'
  | 'follows'

/**
 * Toggle a user-owned graph edge (`userId -> edge -> target`) via Surqlize
 * without any `raw()` string interpolation.
 */
export async function toggleUserEdge(
  edgeTable: ToggleableEdge,
  userId: string,
  target: RecordId,
  data?: Record<string, unknown>
): Promise<boolean> {
  const meRec = new RecordId('user', idStr(userId))
  const existing = await db
    .select(edgeTable)
    .where((e) => and(e.in.eq(meRec as never), e.out.eq(target as never)))
    .limit(1)
    .return((e) => ({ id: e.id }))

  if (existing.length > 0 && existing[0]?.id) {
    await db.delete(existing[0].id)
    return false
  }

  const relate = db.relate(edgeTable, meRec, target)
  if (data && Object.keys(data).length > 0) {
    await relate.set(data as never)
  } else {
    await relate
  }
  return true
}

/**
 * Fetch the bare ID strings for every record a user has linked via an edge.
 * Optionally filter polymorphic edges (like `bookmarked`) to a single target table.
 */
export async function getUserEdgeTargetIds(
  edgeTable: ToggleableEdge,
  userId: string,
  targetTable?: string
): Promise<Set<string>> {
  const meRec = new RecordId('user', idStr(userId))
  const rows = await db
    .select(edgeTable)
    .where((e) => e.in.eq(meRec as never))
    .return((e) => ({ out: e.out }))
  const out = new Set<string>()
  for (const r of rows) {
    if (
      targetTable &&
      r.out instanceof RecordId &&
      String(r.out.table) !== targetTable
    ) {
      continue
    }
    const id = idStr(r.out)
    if (id) out.add(id)
  }
  return out
}

/**
 * Fetch a typed map of all users indexed by bare record id.
 */
export async function listUserSummaries(): Promise<
  Record<string, UserSummary>
> {
  const rows = await db
    .select('user')
    .return((u) => ({
      id: u.id,
      name: u.name,
      handle: u.handle,
      role: u.role,
      avatar: u.avatar,
      online: u.online,
      illustrated: u.illustrated
    }))
  return buildUserMap(rows)
}

/**
 * Safely turn a string/RecordId into a typed RecordId, returning null if blank.
 */
export function toRecordId<Tb extends string>(
  table: Tb,
  value: unknown
): RecordId<Tb> | null {
  const key = idStr(value)
  return key ? new RecordId(table, key) : null
}
