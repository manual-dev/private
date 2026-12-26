import { Icon } from '#ui'
import * as parentCss from '../style.css'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { RqliteStatusSummary } from '../api.ts'

interface HowItWorksProps {
  status: RqliteStatusSummary
}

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

export function HowItWorks({ status }: HowItWorksProps) {
  return (
    <article class={parentCss.card}>
      <div class={parentCss.cardHeader}>
        <h2>
          <Icon
            name='flow-arrow'
            size={18}
          />
          How the integration works
        </h2>
        <span class={parentCss.cardTag}>src/framework/database.ts</span>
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
        <details class={parentCss.details}>
          <summary>Live /nodes JSON</summary>
          <pre class={parentCss.jsonBlock}>{status.nodesJson}</pre>
        </details>
        <details class={parentCss.details}>
          <summary>Live /status summary JSON</summary>
          <pre class={parentCss.jsonBlock}>{status.statusJson}</pre>
        </details>
      </div>
    </article>
  )
}
