import { subscribe } from '#context'
import { sql } from '#database'
import { Form, Head, Icon } from '#ui'
import {
  QUERY_PRESETS,
  addRow,
  deleteRow,
  fetchRqliteStatus,
  getLastQuery,
  getLastReceipt,
  loadInitialQuery,
  resetSeedRows,
  runBatchInsert,
  runConstraintError,
  runCustomQuery,
  runPresetQuery,
  runRollbackDemo
} from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { OperationReceipt, PlaygroundRow } from './api.ts'

export const route = '/rqlite-demo'

const SQL_SNIPPET = `import { sql } from '#database'

const [rows, err] = await sql<Row>\`
  SELECT id, message, created_at
  FROM database_examples
  WHERE id > \${minId}
  ORDER BY id DESC
\``

const TX_SNIPPET = `import { sql, transaction } from '#database'

const [res, err] = await transaction(
  async () => {
  await sql\`INSERT INTO database_examples
    (message) VALUES (\${a})\`
  await sql\`INSERT INTO database_examples
    (message) VALUES (\${b})\`
  await sql\`INSERT INTO database_examples
    (message) VALUES (\${null})\`
})
// err is non-null -> rolled back atomically`

const LIVE_SNIPPET = `import { publish, subscribe } from '#context'

// in view index.tsx:
subscribe('rqlite-demo')

// in api.ts after a write commits to Raft:
publish('rqlite-demo')`

function receiptClass(receipt: OperationReceipt): string {
  if (receipt.kind === 'ok') {
    return `${css.receipt} ${css.receiptOk}`
  }

  if (receipt.kind === 'rollback') {
    return `${css.receipt} ${css.receiptRollback}`
  }

  return `${css.receipt} ${css.receiptError}`
}

function receiptLabel(receipt: OperationReceipt): string {
  if (receipt.kind === 'ok') {
    return 'COMMITTED'
  }

  if (receipt.kind === 'rollback') {
    return 'ROLLED BACK'
  }

  return 'ERROR TUPLE'
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) {
    return 'NULL'
  }

  if (typeof value === 'object') {
    return JSON.stringify(value)
  }

  return String(value)
}

export default async () => {
  subscribe('rqlite-demo')

  const [status, rowsResult, versionResult, initialQuery] =
    await Promise.all([
      fetchRqliteStatus(),
      sql<PlaygroundRow>`
        SELECT id, message, created_at
        FROM database_examples
        ORDER BY id DESC
        LIMIT 30
      `,
      sql<{ user_version: number }>`PRAGMA user_version`,
      getLastQuery() ?? loadInitialQuery()
    ])

  const [rows, rowsErr] = rowsResult
  const [versionRows] = versionResult
  const schemaVersion = Number(versionRows?.[0]?.user_version ?? 0)
  const receipt = getLastReceipt()

  return (
    <section class={css.root}>
      <Head>
        <title>rqlite playground</title>
        <meta
          name='description'
          content='Interactive developer playground for the embedded rqlite Raft + SQLite database integration.'
        />
      </Head>

      <header class={css.header}>
        <nav class={css.nav}>
          <a href='/'>← home</a>
          <a href='/database'>database demo</a>
          <a href='/images-demo'>images demo</a>
          <a href='/formaction-demo'>button actions →</a>
        </nav>
        <h1>
          <Icon
            name='database'
            size={26}
          />{' '}
          rqlite playground
        </h1>
        <p class={css.subtitle}>
          Embedded <strong>rqlited</strong> replicates SQLite over a local
          Raft log and serves HTTP at <code>/db/request?associative</code>.
          Every action below executes real parameterized queries or atomic{' '}
          <code>transaction()</code> batches and broadcasts live updates
          over WebSocket via <code>subscribe(&apos;rqlite-demo&apos;)</code>.
        </p>
      </header>

      <section class={css.telemetryPanel}>
        <div class={css.telemetryTop}>
          <span
            class={
              status.reachable
                ? css.statusBadge
                : `${css.statusBadge} ${css.statusBadgeOffline}`
            }
          >
            <span
              class={
                status.reachable
                  ? css.statusDot
                  : `${css.statusDot} ${css.statusDotOffline}`
              }
            />
            {status.reachable
              ? `Node #${status.nodeId} · Raft ${status.raftState}`
              : `Unreachable (${status.error ?? 'offline'})`}
          </span>
          <span class={css.endpoint}>
            {status.url}/db/request?associative
          </span>
        </div>

        <div class={css.statsGrid}>
          <div class={css.stat}>
            <div class={css.statLabel}>Raft commit index</div>
            <div class={css.statValue}>#{status.commitIndex}</div>
            <div class={css.statHint}>
              term {status.term} · log #{status.lastLogIndex}
            </div>
          </div>

          <div class={css.stat}>
            <div class={css.statLabel}>Engine</div>
            <div class={css.statValue}>{status.version}</div>
            <div class={css.statHint}>
              SQLite {status.sqliteVersion}
              {status.commit ? ` · ${status.commit}` : ''}
            </div>
          </div>

          <div class={css.stat}>
            <div class={css.statLabel}>Storage</div>
            <div class={css.statValue}>{status.dbSize}</div>
            <div class={css.statHint}>
              WAL {status.walSize} · dir {status.dirSize}
            </div>
          </div>

          <div class={css.stat}>
            <div class={css.statLabel}>Safety &amp; schema</div>
            <div class={css.statValue}>v{schemaVersion}</div>
            <div class={css.statHint}>
              FK {status.foreignKeys ? 'ON' : 'OFF'} · {status.journalMode}
            </div>
          </div>

          <div class={css.stat}>
            <div class={css.statLabel}>Conn pool</div>
            <div class={css.statValue}>
              {status.roOpen} RO / {status.rwOpen} RW
            </div>
            <div class={css.statHint}>
              max {status.roMax} / {status.rwMax} · {status.goroutines}g
            </div>
          </div>
        </div>
      </section>

      {receipt && (
        <section
          class={receiptClass(receipt)}
          aria-live='polite'
        >
          <div class={css.receiptHead}>
            <span class={css.receiptTitle}>
              <Icon
                name={
                  receipt.kind === 'ok'
                    ? 'check-circle'
                    : receipt.kind === 'rollback'
                      ? 'arrow-counter-clockwise'
                      : 'warning-circle'
                }
                size={16}
              />
              {receiptLabel(receipt)} · {receipt.action}
            </span>
            <span class={css.receiptMeta}>
              {receipt.durationMs} ms · {receipt.timestamp} UTC
            </span>
          </div>
          <p class={css.receiptDetail}>{receipt.detail}</p>
          <pre class={css.receiptSql}>
            {receipt.statement}  params={receipt.params}
          </pre>
        </section>
      )}

      <div class={css.grid}>
        <article class={css.card}>
          <div class={css.cardHeader}>
            <h2>
              <Icon
                name='table'
                size={18}
              />
              Live table · database_examples
            </h2>
            <span class={css.cardTag}>
              {rows ? `${rows.length} rows` : 'error'}
            </span>
          </div>

          <p class={css.desc}>
            Submit a row using <code>&lt;Form action=&#123;addRow&#125;&gt;</code>.
            Values are bound as positional SQL parameters — never
            interpolated.
          </p>

          <Form
            action={addRow}
            class={css.insertForm}
          >
            <input
              id='rqlite-message'
              class={css.input}
              name='message'
              placeholder='Write a message to commit to Raft…'
              maxlength={240}
              required
            />
            <button
              type='submit'
              class={css.primaryButton}
            >
              Insert row
            </button>
          </Form>

          <div class={css.quickRow}>
            <span>Quick fill:</span>
            <button
              type='button'
              class={css.chip}
              data-sample='shipped on rqlite + raft'
              onclick={browser.fillSampleMessage}
            >
              Sample text
            </button>
            <button
              type='button'
              class={css.chip}
              onclick={browser.fillInjectionPayload}
            >
              Try SQL injection payload
            </button>
          </div>

          {rowsErr ? (
            <div class={css.errorBanner}>{rowsErr.message}</div>
          ) : rows.length === 0 ? (
            <p class={css.emptyRows}>
              Table is empty. Insert a row or reset the sample seed rows.
            </p>
          ) : (
            <ul class={css.rowsList}>
              {rows.map((row) => (
                <li
                  key={row.id}
                  id={`row-${row.id}`}
                  class={css.rowItem}
                >
                  <div class={css.rowMain}>
                    <span class={css.rowMessage}>{row.message}</span>
                    <span class={css.rowMeta}>
                      id={row.id} · {row.created_at}
                    </span>
                  </div>
                  <button
                    action={deleteRow}
                    data={{ id: row.id }}
                    class={css.deleteButton}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article class={css.card}>
          <div class={css.cardHeader}>
            <h2>
              <Icon
                name='git-commit'
                size={18}
              />
              Transactions &amp; safety lab
            </h2>
            <span class={css.cardTag}>?transaction</span>
          </div>

          <p class={css.desc}>
            Every <code>sql</code> call inside <code>transaction()</code> is
            buffered in <code>AsyncLocalStorage</code> and sent in one
            atomic HTTP batch. Watch the Raft commit index above when you
            click these:
          </p>

          <div class={css.labActions}>
            <div class={css.labAction}>
              <div class={css.labCopy}>
                <strong>Atomic 3-row batch</strong>
                <span>
                  Inserts 3 rows in 1 HTTP call and commits as 1 Raft log
                  entry.
                </span>
              </div>
              <button
                action={runBatchInsert}
                class={css.actionBtn}
              >
                Run batch
              </button>
            </div>

            <div class={css.labAction}>
              <div class={css.labCopy}>
                <strong>Rollback on failure</strong>
                <span>
                  2 valid INSERTs + 1 <code>NOT NULL</code> violation. Zero
                  partial writes stick.
                </span>
              </div>
              <button
                action={runRollbackDemo}
                class={`${css.actionBtn} ${css.actionBtnWarn}`}
              >
                Test rollback
              </button>
            </div>

            <div class={css.labAction}>
              <div class={css.labCopy}>
                <strong>STRICT type guard</strong>
                <span>
                  Attempts to put text into an <code>INTEGER</code> primary
                  key and catches <code>[null, Error]</code>.
                </span>
              </div>
              <button
                action={runConstraintError}
                class={`${css.actionBtn} ${css.actionBtnDanger}`}
              >
                Trigger error
              </button>
            </div>

            <div class={css.labAction}>
              <div class={css.labCopy}>
                <strong>Reset sample rows</strong>
                <span>
                  Atomically wipes and re-seeds the 2 migration rows in one
                  transaction.
                </span>
              </div>
              <button
                action={resetSeedRows}
                class={css.actionBtn}
              >
                Reset seed
              </button>
            </div>
          </div>
        </article>
      </div>

      <article class={`${css.card} ${css.explorerCard}`}>
        <div class={css.cardHeader}>
          <h2>
            <Icon
              name='terminal-window'
              size={18}
            />
            Read-only SQL explorer
          </h2>
          <span class={css.cardTag}>POST /db/query?associative</span>
        </div>

        <div class={css.presetRow}>
          {QUERY_PRESETS.map((preset) => (
            <button
              action={runPresetQuery}
              data={{ preset: preset.id }}
              class={
                initialQuery.label === preset.label
                  ? `${css.presetBtn} ${css.presetBtnActive}`
                  : css.presetBtn
              }
            >
              {preset.label}
            </button>
          ))}
        </div>

        <Form
          action={runCustomQuery}
          class={css.queryForm}
        >
          <textarea
            class={css.textarea}
            name='query'
            rows={3}
            maxlength={1000}
            aria-label='Read-only SQL query'
          >
            {initialQuery.query}
          </textarea>
          <div class={css.queryFooter}>
            <span class={css.queryMeta}>
              {initialQuery.error
                ? `error · ${initialQuery.durationMs} ms`
                : `${initialQuery.rows.length} rows · ${initialQuery.durationMs} ms · ${initialQuery.timestamp} UTC`}
            </span>
            <button
              type='submit'
              class={css.primaryButton}
            >
              Run query
            </button>
          </div>
        </Form>

        {initialQuery.error ? (
          <div class={css.errorBanner}>{initialQuery.error}</div>
        ) : initialQuery.rows.length === 0 ? (
          <p class={css.emptyRows}>Query returned 0 rows.</p>
        ) : (
          <div class={css.tableWrap}>
            <table class={css.table}>
              <thead>
                <tr>
                  {initialQuery.columns.map((col) => (
                    <th>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {initialQuery.rows.map((row) => (
                  <tr>
                    {initialQuery.columns.map((col) => (
                      <td>{formatCell(row[col])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {initialQuery.rawJson && (
          <details class={css.details}>
            <summary>Raw rqlite JSON response</summary>
            <pre class={css.jsonBlock}>{initialQuery.rawJson}</pre>
          </details>
        )}
      </article>

      <article class={css.card}>
        <div class={css.cardHeader}>
          <h2>
            <Icon
              name='flow-arrow'
              size={18}
            />
            How the integration works
          </h2>
          <span class={css.cardTag}>src/framework/database.ts</span>
        </div>

        <div class={css.pipeline}>
          <div class={css.stage}>
            <div class={css.stageNum}>Step 1</div>
            <div class={css.stageTitle}>Tagged SQL template</div>
            <p class={css.stageDesc}>
              <code>sql`...`</code> turns interpolated values into positional{' '}
              <code>?</code> params with boolean/null normalization.
            </p>
          </div>
          <div class={css.stage}>
            <div class={css.stageNum}>Step 2</div>
            <div class={css.stageTitle}>Optional tx buffer</div>
            <p class={css.stageDesc}>
              Inside <code>transaction()</code>, statements buffer in{' '}
              <code>AsyncLocalStorage</code> so concurrent requests never
              mix.
            </p>
          </div>
          <div class={css.stage}>
            <div class={css.stageNum}>Step 3</div>
            <div class={css.stageTitle}>rqlite HTTP API</div>
            <p class={css.stageDesc}>
              Posts JSON array to <code>/db/request?associative</code> (plus{' '}
              <code>&amp;transaction</code>) on <code>RQLITE_URL</code>.
            </p>
          </div>
          <div class={css.stage}>
            <div class={css.stageNum}>Step 4</div>
            <div class={css.stageTitle}>Raft → SQLite → Live</div>
            <p class={css.stageDesc}>
              Commits to Raft, applies to <code>STRICT</code> SQLite with
              FKs on, returns <code>[rows, err]</code>, then{' '}
              <code>publish()</code> morphs tabs.
            </p>
          </div>
        </div>

        <div class={css.codeGrid}>
          <div
            class={css.codeCard}
            data-code-card
          >
            <div class={css.codeHead}>
              <span>Parameterized query</span>
              <button
                type='button'
                class={css.copyBtn}
                onclick={browser.copyCode}
              >
                Copy
              </button>
            </div>
            <pre class={css.codeBody}>
              <code>{SQL_SNIPPET}</code>
            </pre>
          </div>

          <div
            class={css.codeCard}
            data-code-card
          >
            <div class={css.codeHead}>
              <span>Atomic transaction</span>
              <button
                type='button'
                class={css.copyBtn}
                onclick={browser.copyCode}
              >
                Copy
              </button>
            </div>
            <pre class={css.codeBody}>
              <code>{TX_SNIPPET}</code>
            </pre>
          </div>

          <div
            class={css.codeCard}
            data-code-card
          >
            <div class={css.codeHead}>
              <span>Real-time live updates</span>
              <button
                type='button'
                class={css.copyBtn}
                onclick={browser.copyCode}
              >
                Copy
              </button>
            </div>
            <pre class={css.codeBody}>
              <code>{LIVE_SNIPPET}</code>
            </pre>
          </div>
        </div>

        <div class={css.inspectorGrid}>
          <details class={css.details}>
            <summary>Live /nodes JSON</summary>
            <pre class={css.jsonBlock}>{status.nodesJson}</pre>
          </details>
          <details class={css.details}>
            <summary>Live /status summary JSON</summary>
            <pre class={css.jsonBlock}>{status.statusJson}</pre>
          </details>
        </div>
      </article>
    </section>
  )
}
