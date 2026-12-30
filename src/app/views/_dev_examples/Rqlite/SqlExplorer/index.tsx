import { Form, Icon } from '#ui'
import {
  QUERY_PRESETS,
  runCustomQuery,
  runPresetQuery
} from '../api.ts'
import * as css from './style.css'

import type { QueryResultState } from '../api.ts'

interface SqlExplorerProps {
  initialQuery: QueryResultState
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

export function SqlExplorer({ initialQuery }: SqlExplorerProps) {
  return (
    <article
      class={css.card}
      data-variant='explorer'
    >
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
            class={css.presetBtn}
            data-active={
              initialQuery.label === preset.label ? 'true' : undefined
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
      ) : null}
      {!initialQuery.error && initialQuery.rows.length === 0 ? (
        <p class={css.emptyRows}>Query returned 0 rows.</p>
      ) : null}
      {!initialQuery.error && initialQuery.rows.length > 0 ? (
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
      ) : null}

      {initialQuery.rawJson && (
        <details class={css.details}>
          <summary>Raw rqlite JSON response</summary>
          <pre class={css.jsonBlock}>{initialQuery.rawJson}</pre>
        </details>
      )}
    </article>
  )
}
