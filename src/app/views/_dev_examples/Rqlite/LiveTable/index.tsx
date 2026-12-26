import { Form, Icon } from '#ui'
import { addRow, deleteRow } from '../api.ts'
import * as parentCss from '../style.css'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { PlaygroundRow } from '../api.ts'

interface LiveTableProps {
  rows: PlaygroundRow[] | null
  rowsErr: Error | null
}

export function LiveTable({ rows, rowsErr }: LiveTableProps) {
  return (
    <article class={parentCss.card}>
      <div class={parentCss.cardHeader}>
        <h2>
          <Icon
            name='table'
            size={18}
          />
          Live table · database_examples
        </h2>
        <span class={parentCss.cardTag}>
          {rows ? `${rows.length} rows` : 'error'}
        </span>
      </div>

      <p class={parentCss.desc}>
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
          class={parentCss.primaryButton}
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
        <div class={parentCss.errorBanner}>{rowsErr.message}</div>
      ) : !rows || rows.length === 0 ? (
        <p class={parentCss.emptyRows}>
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
  )
}
