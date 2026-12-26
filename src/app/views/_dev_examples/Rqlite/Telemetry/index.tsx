import { Icon } from '#ui'
import * as css from '../style.css'

import type { OperationReceipt, RqliteStatusSummary } from '../api.ts'

interface TelemetryProps {
  status: RqliteStatusSummary
  schemaVersion: number
  receipt: OperationReceipt | null
}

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

export function Telemetry({
  status,
  schemaVersion,
  receipt
}: TelemetryProps) {
  return (
    <>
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
    </>
  )
}
