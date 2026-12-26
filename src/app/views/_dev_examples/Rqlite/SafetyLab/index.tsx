import { Icon } from '#ui'
import {
  resetSeedRows,
  runBatchInsert,
  runConstraintError,
  runRollbackDemo
} from '../api.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'

export function SafetyLab() {
  return (
    <article class={parentCss.card}>
      <div class={parentCss.cardHeader}>
        <h2>
          <Icon
            name='git-commit'
            size={18}
          />
          Transactions &amp; safety lab
        </h2>
        <span class={parentCss.cardTag}>?transaction</span>
      </div>

      <p class={parentCss.desc}>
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
  )
}
