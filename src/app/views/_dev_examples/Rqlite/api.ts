import { publish } from '#context'
import { sql, transaction } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface PlaygroundRow {
  id: number
  message: string
  created_at: string
}

export interface OperationReceipt {
  kind: 'ok' | 'error' | 'rollback'
  action: string
  statement: string
  params: string
  durationMs: number
  detail: string
  timestamp: string
}

export interface QueryResultState {
  label: string
  query: string
  columns: string[]
  rows: Record<string, unknown>[]
  durationMs: number
  error: string | null
  rawJson: string
  timestamp: string
}

export interface RqliteStatusSummary {
  reachable: boolean
  url: string
  version: string
  sqliteVersion: string
  commit: string
  raftState: string
  term: number
  commitIndex: number
  lastLogIndex: number
  numPeers: number
  nodeId: string
  raftAddr: string
  dbSize: string
  walSize: string
  dirSize: string
  foreignKeys: boolean
  journalMode: string
  roOpen: number
  roMax: number
  rwOpen: number
  rwMax: number
  goroutines: number
  cpus: number
  pageCount: number
  pageSize: number
  nodesJson: string
  statusJson: string
  error: string | null
}

export interface QueryPreset {
  id: string
  label: string
  sql: string
}

export const QUERY_PRESETS: readonly QueryPreset[] = [
  {
    id: 'examples',
    label: 'database_examples',
    sql: 'SELECT id, message, created_at FROM database_examples ORDER BY id DESC LIMIT 20'
  },
  {
    id: 'schema',
    label: 'tables & schema',
    sql: "SELECT name, type, sql FROM sqlite_master WHERE type = 'table' ORDER BY name"
  },
  {
    id: 'counts',
    label: 'row counts',
    sql: "SELECT 'database_examples' AS table_name, COUNT(*) AS row_count FROM database_examples UNION ALL SELECT 'uploads', COUNT(*) FROM uploads"
  },
  {
    id: 'uploads',
    label: 'uploads',
    sql: 'SELECT id, filename, mime_type, size, width, height FROM uploads ORDER BY id DESC LIMIT 10'
  },
  {
    id: 'engine',
    label: 'sqlite version',
    sql: "SELECT sqlite_version() AS sqlite_version, datetime('now') AS utc_now, (SELECT COUNT(*) FROM pragma_compile_options()) AS compile_options"
  },
  {
    id: 'pragmas',
    label: 'compile options',
    sql: 'SELECT * FROM pragma_compile_options() LIMIT 16'
  }
]

const TOPIC = 'rqlite-demo'
const MAX_MESSAGE_LEN = 240
const MAX_QUERY_LEN = 1000
const trailingSlashPattern = /\/+$/
const trailingSemicolonPattern = /;+\s*$/
const readOnlyPrefixPattern = /^(?:select|with|explain|pragma)\b/i

let lastReceipt: OperationReceipt | null = null
let lastQuery: QueryResultState | null = null

function rqliteBaseUrl(): string {
  const raw = Bun.env.RQLITE_URL || 'http://127.0.0.1:4001'

  return raw.replace(trailingSlashPattern, '')
}

function nowTime(): string {
  return new Date().toISOString().slice(11, 19)
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }

  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${Math.round(bytes)} B`
}

function roundMs(start: number): number {
  return Math.round((performance.now() - start) * 100) / 100
}

function setReceipt(
  receipt: Omit<OperationReceipt, 'timestamp'>
): void {
  lastReceipt = {
    ...receipt,
    timestamp: nowTime()
  }
}

export function getLastReceipt(): OperationReceipt | null {
  return lastReceipt
}

export function getLastQuery(): QueryResultState | null {
  return lastQuery
}

interface RawNodesMap {
  [id: string]: {
    id?: string
    addr?: string
    api_addr?: string
    leader?: boolean
    reachable?: boolean
    voter?: boolean
    version?: string
    time_s?: string
  }
}

interface RawStatusPayload {
  build?: { version?: string; commit?: string }
  runtime?: { num_goroutine?: number; num_cpu?: number }
  store?: {
    node_id?: string
    dir_size?: number
    raft?: {
      state?: string
      term?: string | number
      commit_index?: string | number
      last_log_index?: string | number
      num_peers?: number
    }
    leader?: { addr?: string; node_id?: string }
    sqlite3?: {
      version?: string
      db_size_friendly?: string
      wal_size_friendly?: string
      pragmas?: {
        rw?: { foreign_keys?: string; journal_mode?: string }
      }
      conn_pool_stats?: {
        ro?: {
          open_connections?: number
          max_open_connections?: number
        }
        rw?: {
          open_connections?: number
          max_open_connections?: number
        }
      }
      mem_stats?: { page_count?: number; page_size?: number }
    }
  }
}

export async function fetchRqliteStatus(): Promise<RqliteStatusSummary> {
  const url = rqliteBaseUrl()

  try {
    const [statusRes, nodesRes] = await Promise.all([
      fetch(`${url}/status`),
      fetch(`${url}/nodes`)
    ])

    if (!statusRes.ok) {
      throw new Error(`HTTP ${statusRes.status} from /status`)
    }

    const status = (await statusRes.json()) as RawStatusPayload
    const nodes = nodesRes.ok
      ? ((await nodesRes.json()) as RawNodesMap)
      : {}
    const raft = status.store?.raft
    const sqlite = status.store?.sqlite3
    const rwPool = sqlite?.conn_pool_stats?.rw
    const roPool = sqlite?.conn_pool_stats?.ro
    const compactStatus = {
      build: status.build,
      store: {
        node_id: status.store?.node_id,
        leader: status.store?.leader,
        dir_size: status.store?.dir_size,
        raft: {
          state: raft?.state,
          term: Number(raft?.term ?? 0),
          commit_index: Number(raft?.commit_index ?? 0),
          last_log_index: Number(raft?.last_log_index ?? 0),
          num_peers: raft?.num_peers ?? 0
        },
        sqlite3: {
          version: sqlite?.version,
          db_size_friendly: sqlite?.db_size_friendly,
          wal_size_friendly: sqlite?.wal_size_friendly,
          pragmas: sqlite?.pragmas,
          conn_pool_stats: sqlite?.conn_pool_stats,
          mem_stats: sqlite?.mem_stats
        }
      },
      runtime: status.runtime
    }

    return {
      reachable: true,
      url,
      version: status.build?.version ?? 'unknown',
      sqliteVersion: sqlite?.version ?? 'unknown',
      commit: (status.build?.commit ?? '').slice(0, 7),
      raftState: raft?.state ?? 'Unknown',
      term: Number(raft?.term ?? 0),
      commitIndex: Number(raft?.commit_index ?? 0),
      lastLogIndex: Number(raft?.last_log_index ?? 0),
      numPeers: raft?.num_peers ?? 0,
      nodeId: status.store?.node_id ?? '1',
      raftAddr: status.store?.leader?.addr ?? 'loopback',
      dbSize: sqlite?.db_size_friendly ?? '0 B',
      walSize: sqlite?.wal_size_friendly ?? '0 B',
      dirSize: formatBytes(status.store?.dir_size ?? 0),
      foreignKeys: sqlite?.pragmas?.rw?.foreign_keys === '1',
      journalMode: (
        sqlite?.pragmas?.rw?.journal_mode ?? 'unknown'
      ).toUpperCase(),
      roOpen: roPool?.open_connections ?? 0,
      roMax: roPool?.max_open_connections ?? 0,
      rwOpen: rwPool?.open_connections ?? 0,
      rwMax: rwPool?.max_open_connections ?? 0,
      goroutines: status.runtime?.num_goroutine ?? 0,
      cpus: status.runtime?.num_cpu ?? 0,
      pageCount: sqlite?.mem_stats?.page_count ?? 0,
      pageSize: sqlite?.mem_stats?.page_size ?? 0,
      nodesJson: JSON.stringify(nodes, null, 2),
      statusJson: JSON.stringify(compactStatus, null, 2),
      error: null
    }
  } catch (cause) {
    return {
      reachable: false,
      url,
      version: 'unreachable',
      sqliteVersion: 'unknown',
      commit: '',
      raftState: 'Offline',
      term: 0,
      commitIndex: 0,
      lastLogIndex: 0,
      numPeers: 0,
      nodeId: '-',
      raftAddr: '-',
      dbSize: '-',
      walSize: '-',
      dirSize: '-',
      foreignKeys: false,
      journalMode: '-',
      roOpen: 0,
      roMax: 0,
      rwOpen: 0,
      rwMax: 0,
      goroutines: 0,
      cpus: 0,
      pageCount: 0,
      pageSize: 0,
      nodesJson: '{}',
      statusJson: '{}',
      error: cause instanceof Error ? cause.message : String(cause)
    }
  }
}

export async function addRow({ data }: ActionContext): Promise<void> {
  const raw = typeof data.message === 'string' ? data.message : ''
  const message = raw.trim().slice(0, MAX_MESSAGE_LEN)

  if (!message) {
    setReceipt({
      kind: 'error',
      action: 'addRow',
      statement: 'INSERT INTO database_examples (message) VALUES (?)',
      params: '[]',
      durationMs: 0,
      detail: 'Message cannot be empty.'
    })
    publish(TOPIC)

    return
  }

  const start = performance.now()
  const [, err] = await sql`
    INSERT INTO database_examples (message)
    VALUES (${message})
  `
  const durationMs = roundMs(start)

  if (err) {
    setReceipt({
      kind: 'error',
      action: 'addRow',
      statement: 'INSERT INTO database_examples (message) VALUES (?)',
      params: JSON.stringify([message]),
      durationMs,
      detail: err.message
    })
    publish(TOPIC)

    return
  }

  setReceipt({
    kind: 'ok',
    action: 'addRow',
    statement: 'INSERT INTO database_examples (message) VALUES (?)',
    params: JSON.stringify([message]),
    durationMs,
    detail: 'Committed 1 parameterized statement to the Raft log.'
  })
  publish(TOPIC)
}

export async function deleteRow({
  data
}: ActionContext): Promise<void> {
  const id = Number(data.id)

  if (!Number.isInteger(id) || id <= 0) {
    setReceipt({
      kind: 'error',
      action: 'deleteRow',
      statement: 'DELETE FROM database_examples WHERE id = ?',
      params: JSON.stringify([data.id]),
      durationMs: 0,
      detail: 'Invalid row id.'
    })
    publish(TOPIC)

    return
  }

  const start = performance.now()
  const [, err] = await sql`
    DELETE FROM database_examples WHERE id = ${id}
  `
  const durationMs = roundMs(start)

  if (err) {
    setReceipt({
      kind: 'error',
      action: 'deleteRow',
      statement: 'DELETE FROM database_examples WHERE id = ?',
      params: JSON.stringify([id]),
      durationMs,
      detail: err.message
    })
    publish(TOPIC)

    return
  }

  setReceipt({
    kind: 'ok',
    action: 'deleteRow',
    statement: 'DELETE FROM database_examples WHERE id = ?',
    params: JSON.stringify([id]),
    durationMs,
    detail: `Deleted row #${id} via standalone <button action={deleteRow}>.`
  })
  publish(TOPIC)
}

export async function runBatchInsert(): Promise<void> {
  const stamp = nowTime()
  const messages = [
    `batch 1/3 · raft commit (${stamp})`,
    `batch 2/3 · same HTTP roundtrip (${stamp})`,
    `batch 3/3 · single log entry (${stamp})`
  ]
  const start = performance.now()
  const [, err] = await transaction(async () => {
    for (const message of messages) {
      await sql`
        INSERT INTO database_examples (message)
        VALUES (${message})
      `
    }
  })
  const durationMs = roundMs(start)

  if (err) {
    setReceipt({
      kind: 'error',
      action: 'transaction · batch insert',
      statement:
        '3× INSERT INTO database_examples (message) VALUES (?)',
      params: JSON.stringify(messages),
      durationMs,
      detail: err.message
    })
    publish(TOPIC)

    return
  }

  setReceipt({
    kind: 'ok',
    action: 'transaction · batch insert',
    statement:
      'POST /db/request?associative&transaction [3× INSERT statements]',
    params: JSON.stringify(messages),
    durationMs,
    detail:
      'Inserted 3 rows atomically in 1 HTTP call and 1 Raft log entry.'
  })
  publish(TOPIC)
}

export async function runRollbackDemo(): Promise<void> {
  const stamp = nowTime()
  const start = performance.now()
  const [, err] = await transaction(async () => {
    await sql`
      INSERT INTO database_examples (message)
      VALUES (${`should roll back 1/2 (${stamp})`})
    `
    await sql`
      INSERT INTO database_examples (message)
      VALUES (${`should roll back 2/2 (${stamp})`})
    `
    await sql`
      INSERT INTO database_examples (message)
      VALUES (${null})
    `
  })
  const durationMs = roundMs(start)

  setReceipt({
    kind: 'rollback',
    action: 'transaction · rollback test',
    statement:
      '2× valid INSERT + 1× NOT NULL violation (VALUES (NULL))',
    params: JSON.stringify([
      `should roll back 1/2 (${stamp})`,
      `should roll back 2/2 (${stamp})`,
      null
    ]),
    durationMs,
    detail: err
      ? `Rolled back all 3 statements — 0 rows written. Error: ${err.message}`
      : 'Unexpected success'
  })
  publish(TOPIC)
}

export async function runConstraintError(): Promise<void> {
  const start = performance.now()
  const [, err] = await sql`
    INSERT INTO database_examples (id, message)
    VALUES (${'not-an-integer'}, ${'strict type check'})
  `
  const durationMs = roundMs(start)

  setReceipt({
    kind: 'error',
    action: 'sql · STRICT type guard',
    statement:
      'INSERT INTO database_examples (id, message) VALUES (?, ?)',
    params: JSON.stringify(['not-an-integer', 'strict type check']),
    durationMs,
    detail: err
      ? `Returned [null, Error] cleanly without throwing: ${err.message}`
      : 'Unexpected success'
  })
  publish(TOPIC)
}

export async function resetSeedRows(): Promise<void> {
  const start = performance.now()
  const [, err] = await transaction(async () => {
    await sql`DELETE FROM database_examples`
    await sql`
      INSERT INTO database_examples (id, message)
      VALUES (1, ${'first example row'})
    `
    await sql`
      INSERT INTO database_examples (id, message)
      VALUES (2, ${'another row from sqlite'})
    `
  })
  const durationMs = roundMs(start)

  if (err) {
    setReceipt({
      kind: 'error',
      action: 'transaction · reset',
      statement: 'DELETE + 2× seed INSERT',
      params: '[]',
      durationMs,
      detail: err.message
    })
    publish(TOPIC)

    return
  }

  setReceipt({
    kind: 'ok',
    action: 'transaction · reset',
    statement: 'DELETE FROM database_examples + 2× seed INSERT',
    params: '[]',
    durationMs,
    detail: 'Atomically reset database_examples to the 2 seed rows.'
  })
  publish(TOPIC)
}

async function executeReadOnlyQuery(
  label: string,
  rawQuery: string
): Promise<void> {
  const query = rawQuery.trim().replace(trailingSemicolonPattern, '')

  if (!query || query.length > MAX_QUERY_LEN) {
    lastQuery = {
      label,
      query,
      columns: [],
      rows: [],
      durationMs: 0,
      error: `Enter a read-only SQL query between 1 and ${MAX_QUERY_LEN} characters.`,
      rawJson: '',
      timestamp: nowTime()
    }
    publish(TOPIC)

    return
  }

  if (query.includes(';') || !readOnlyPrefixPattern.test(query)) {
    lastQuery = {
      label,
      query,
      columns: [],
      rows: [],
      durationMs: 0,
      error:
        'Only a single read-only statement (SELECT, WITH, EXPLAIN, or PRAGMA) is allowed here.',
      rawJson: '',
      timestamp: nowTime()
    }
    publish(TOPIC)

    return
  }

  const start = performance.now()
  const endpoint = `${rqliteBaseUrl()}/db/query?associative`

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify([query])
    })
    const durationMs = roundMs(start)

    if (!response.ok) {
      const detail = await response.text()

      lastQuery = {
        label,
        query,
        columns: [],
        rows: [],
        durationMs,
        error: `rqlite HTTP ${response.status}${detail ? `: ${detail}` : ''}`,
        rawJson: '',
        timestamp: nowTime()
      }
      publish(TOPIC)

      return
    }

    const body = (await response.json()) as {
      results?: {
        rows?: Record<string, unknown>[] | null
        error?: string
        error_v2?: { message?: string }
      }[]
      error?: string
      error_v2?: { message?: string }
    }
    const entry = body.results?.[0]
    const errorMessage =
      body.error_v2?.message ||
      body.error ||
      entry?.error_v2?.message ||
      entry?.error

    if (errorMessage) {
      lastQuery = {
        label,
        query,
        columns: [],
        rows: [],
        durationMs,
        error: errorMessage,
        rawJson: JSON.stringify(body, null, 2),
        timestamp: nowTime()
      }
      publish(TOPIC)

      return
    }

    const rows = entry?.rows ?? []
    const columns = rows.length > 0 ? Object.keys(rows[0]!) : []

    lastQuery = {
      label,
      query,
      columns,
      rows,
      durationMs,
      error: null,
      rawJson: JSON.stringify(body, null, 2),
      timestamp: nowTime()
    }
  } catch (cause) {
    lastQuery = {
      label,
      query,
      columns: [],
      rows: [],
      durationMs: roundMs(start),
      error: cause instanceof Error ? cause.message : String(cause),
      rawJson: '',
      timestamp: nowTime()
    }
  }

  publish(TOPIC)
}

export async function runPresetQuery({
  data
}: ActionContext): Promise<void> {
  const preset = QUERY_PRESETS.find((item) => item.id === data.preset)

  if (!preset) {
    return
  }

  await executeReadOnlyQuery(preset.label, preset.sql)
}

export async function runCustomQuery({
  data
}: ActionContext): Promise<void> {
  const raw = typeof data.query === 'string' ? data.query : ''

  await executeReadOnlyQuery('custom query', raw)
}

export async function loadInitialQuery(): Promise<QueryResultState> {
  if (lastQuery) {
    return lastQuery
  }

  const preset = QUERY_PRESETS[1]!
  await executeReadOnlyQuery(preset.label, preset.sql)

  return lastQuery!
}
