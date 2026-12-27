import { AsyncLocalStorage } from 'node:async_hooks'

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

const trailingSlashPattern = /\/+$/
const txStorage = new AsyncLocalStorage<TxContext>()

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
      throw new TypeError(`Unsupported non-finite SQL number: ${value}`)
    }

    return value
  }

  throw new TypeError(`Unsupported SQL parameter type: ${typeof value}`)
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

async function postStatements<T>(
  statements: SqlStatement[],
  inTransaction: boolean
): Promise<DbTuple<RqliteResultEntry<T>[]>> {
  const suffix = inTransaction ? '&transaction' : ''
  const url = `${getRqliteUrl()}/db/request?associative${suffix}`

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statements),
      signal: AbortSignal.timeout(15_000)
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

    const results = body.results ?? []

    for (const entry of results) {
      const entryError = extractEntryError(entry)

      if (entryError) {
        return [null, entryError]
      }
    }

    return [results, null]
  } catch (cause) {
    return [null, toError(cause)]
  }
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
