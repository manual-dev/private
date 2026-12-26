import { subscribe } from '#context'
import { sql } from '#database'
import { Head, Icon } from '#ui'
import {
  fetchRqliteStatus,
  getLastQuery,
  getLastReceipt,
  loadInitialQuery
} from './api.ts'
import { HowItWorks } from './HowItWorks/index.tsx'
import { LiveTable } from './LiveTable/index.tsx'
import { SafetyLab } from './SafetyLab/index.tsx'
import { SqlExplorer } from './SqlExplorer/index.tsx'
import * as css from './style.css'
import { Telemetry } from './Telemetry/index.tsx'

import type { PlaygroundRow } from './api.ts'

export const route = '/rqlite-demo'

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

      <Telemetry
        status={status}
        schemaVersion={schemaVersion}
        receipt={receipt}
      />

      <div class={css.grid}>
        <LiveTable
          rows={rows}
          rowsErr={rowsErr}
        />
        <SafetyLab />
      </div>

      <SqlExplorer initialQuery={initialQuery} />

      <HowItWorks status={status} />
    </section>
  )
}
