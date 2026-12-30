import { requests } from './context.ts'

import { AsyncLocalStorage } from 'node:async_hooks'

import type { RequestContext } from './context.ts'

type SqlParam = string | number | null
type SqlStatement = [string, ...SqlParam[]]

interface RqliteErrorV2 {
  message?: string
}

interface RqliteResultEntry<T> {
  rows?: T[] | null
  error?: string
  error_v2?: RqliteErrorV2
}

interface RqliteResponse<T> {
  results?: RqliteResultEntry<T>[]
  error?: string
  error_v2?: RqliteErrorV2
}

type DbTuple<T> = [T, null] | [null, Error]

interface TxContext {
  statements: SqlStatement[]
  error?: Error
}

interface BatchEntry {
  statement: SqlStatement
  resolvers: Array<(result: DbTuple<unknown[]>) => void>
}

interface BatchContext {
  entries: BatchEntry[]
  byKey: Map<string, BatchEntry>
  scheduled: boolean
}

const trailingSlashPattern = /\/+$/
const readQueryStartPattern = /^\s*(?:SELECT|WITH)\b/i
const cteWritePattern = /\)\s*(?:INSERT|UPDATE|DELETE|REPLACE)\b/i
const txStorage = new AsyncLocalStorage<TxContext>()
const batches = new WeakMap<RequestContext, BatchContext>()

function getRqliteUrl(): string {
  const raw = Bun.env.RQLITE_URL || 'http://127.0.0.1:4001'

  return raw.replace(trailingSlashPattern, '')
}

function toError(cause: unknown): Error {
  if (cause instanceof Error) {
    return cause
  }

  return new Error(
    typeof cause === 'string' ? cause : JSON.stringify(cause)
  )
}

function normalizeParam(value: unknown): SqlParam {
  if (typeof value === 'boolean') {
    return value ? 1 : 0
  }

  if (value === undefined || value === null) {
    return null
  }

  if (typeof value === 'string') {
    return value
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError(
        `Unsupported non-finite SQL number: ${value}`
      )
    }

    return value
  }

  throw new TypeError(
    `Unsupported SQL parameter type: ${typeof value}`
  )
}

function buildStatement(
  strings: TemplateStringsArray,
  values: unknown[]
): SqlStatement {
  let query = strings[0] ?? ''
  const params: SqlParam[] = []

  for (const [index, value] of values.entries()) {
    query += `?${strings[index + 1] ?? ''}`
    params.push(normalizeParam(value))
  }

  return [query, ...params]
}

function extractEntryError<T>(
  entry: RqliteResultEntry<T> | undefined
): Error | undefined {
  const message = entry?.error_v2?.message || entry?.error

  return message ? new Error(message) : undefined
}

function isDedupeableRead(
  statement: SqlStatement,
  context: RequestContext
): boolean {
  if (context.request.method !== 'GET') {
    return false
  }

  const query = statement[0]

  return (
    readQueryStartPattern.test(query) && !cteWritePattern.test(query)
  )
}

function getBatch(context: RequestContext): BatchContext {
  let batch = batches.get(context)

  if (!batch) {
    batch = {
      entries: [],
      byKey: new Map(),
      scheduled: false
    }
    batches.set(context, batch)
  }

  return batch
}

function resolveEntry(
  entry: BatchEntry,
  result: DbTuple<unknown[]>
): void {
  for (const resolve of entry.resolvers) {
    resolve(result)
  }
}

async function fetchRqlite<T>(
  statements: SqlStatement[],
  inTransaction: boolean
): Promise<DbTuple<RqliteResultEntry<T>[]>> {
  const isReadOnly =
    !inTransaction &&
    statements.every(
      (statement) =>
        readQueryStartPattern.test(statement[0]) &&
        !cteWritePattern.test(statement[0])
    )
  const url = isReadOnly
    ? `${getRqliteUrl()}/db/query?associative&level=none`
    : `${getRqliteUrl()}/db/request?associative${inTransaction ? '&transaction' : ''}`

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statements)
    })

    if (!response.ok) {
      const detail = await response.text()

      return [
        null,
        new Error(
          `rqlite HTTP ${response.status}${detail ? `: ${detail}` : ''}`
        )
      ]
    }

    const body = (await response.json()) as RqliteResponse<T>
    const topError = body.error_v2?.message || body.error

    if (topError) {
      return [null, new Error(topError)]
    }

    return [body.results ?? [], null]
  } catch (cause) {
    return [null, toError(cause)]
  }
}

async function postStatements<T>(
  statements: SqlStatement[],
  inTransaction: boolean
): Promise<DbTuple<RqliteResultEntry<T>[]>> {
  const [results, err] = await fetchRqlite<T>(
    statements,
    inTransaction
  )

  if (err) {
    return [null, err]
  }

  for (const entry of results) {
    const entryError = extractEntryError(entry)

    if (entryError) {
      return [null, entryError]
    }
  }

  return [results, null]
}

async function flushBatch(batch: BatchContext): Promise<void> {
  // WHY: Snapshot and clear synchronously so queries awaited after this wave form the next batch.
  const entries = batch.entries

  batch.entries = []
  batch.byKey.clear()
  batch.scheduled = false

  if (!entries.length) {
    return
  }

  const [results, err] = await fetchRqlite<unknown>(
    entries.map((entry) => entry.statement),
    false
  )

  if (err) {
    for (const entry of entries) {
      resolveEntry(entry, [null, err])
    }

    return
  }

  for (const [index, entry] of entries.entries()) {
    const resultEntry = results[index]

    if (!resultEntry) {
      resolveEntry(entry, [
        null,
        new Error('Missing rqlite result entry')
      ])
      continue
    }

    const entryError = extractEntryError(resultEntry)

    if (entryError) {
      resolveEntry(entry, [null, entryError])
      continue
    }

    resolveEntry(entry, [resultEntry.rows ?? [], null])
  }
}

function enqueueStatement<T>(
  statement: SqlStatement,
  context: RequestContext
): Promise<DbTuple<T[]>> {
  const batch = getBatch(context)
  const dedupeKey = isDedupeableRead(statement, context)
    ? JSON.stringify(statement)
    : undefined

  if (dedupeKey !== undefined) {
    const existing = batch.byKey.get(dedupeKey)

    if (existing) {
      return new Promise((resolve) => {
        existing.resolvers.push(
          resolve as (result: DbTuple<unknown[]>) => void
        )
      })
    }
  }

  return new Promise((resolve) => {
    const entry: BatchEntry = {
      statement,
      resolvers: [resolve as (result: DbTuple<unknown[]>) => void]
    }

    batch.entries.push(entry)

    if (dedupeKey !== undefined) {
      batch.byKey.set(dedupeKey, entry)
    }

    if (!batch.scheduled) {
      batch.scheduled = true
      queueMicrotask(() => {
        void flushBatch(batch)
      })
    }
  })
}

export async function sql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<DbTuple<T[]>> {
  const tx = txStorage.getStore()

  try {
    const statement = buildStatement(strings, values)

    if (tx) {
      tx.statements.push(statement)

      return [[], null]
    }

    const context = requests.getStore()

    if (context) {
      return await enqueueStatement<T>(statement, context)
    }

    const [results, err] = await postStatements<T>([statement], false)

    if (err) {
      return [null, err]
    }

    return [results[0]?.rows ?? [], null]
  } catch (cause) {
    const error = toError(cause)

    if (tx) {
      tx.error ??= error
    }

    return [null, error]
  }
}

export async function transaction<T = Record<string, unknown>>(
  callback: () => unknown
): Promise<DbTuple<T[][]>> {
  const outer = txStorage.getStore()
  const tx: TxContext = { statements: [] }

  try {
    await txStorage.run(tx, callback)
  } catch (cause) {
    return [null, toError(cause)]
  }

  if (tx.error) {
    return [null, tx.error]
  }

  if (outer) {
    outer.statements.push(...tx.statements)

    return [[], null]
  }

  if (!tx.statements.length) {
    return [[], null]
  }

  const [results, err] = await postStatements<T>(tx.statements, true)

  if (err) {
    return [null, err]
  }

  return [results.map((entry) => entry.rows ?? []), null]
}
