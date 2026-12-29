import { Form, Icon } from '#ui'
import { getAdminSystemData } from '../api.ts'
import * as browser from '../browser.ts'
import { AdminGate, AdminLayout, resolveAdminGate } from '../layout.tsx'
import { formatBytes, formatUptime } from '../types.ts'
import { buildCoreBackupJson, purgeExpiredFromSystemAction } from './api.ts'
import * as css from '../style.css'

export const route = '/admin/system'

export default async function AdminSystemView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const [data, backupJson] = await Promise.all([
    getAdminSystemData(),
    buildCoreBackupJson()
  ])
  const { runtime, tables, coreCounts, expiredSessions, settings } = data

  return (
    <AdminLayout
      title='System'
      subtitle={`Bun ${runtime.bunVersion} · schema v${runtime.schemaVersion}`}
      activePath='/admin/system'
      admin={admin}
      headerActions={
        <button
          type='button'
          class={css.primaryBtn}
          data-payload-id='system-backup-payload'
          data-filename={`dforum-admin-backup-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={browser.downloadPayload}
        >
          <Icon name='download-simple' size={14} />
          <span>Download backup</span>
        </button>
      }
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>System & diagnostics</h1>
          <p class={css.pageSubtitle}>
            Live runtime telemetry, database schema inventory, maintenance tasks, and safe core exports.
          </p>
        </div>
      </div>

      <section class={css.kpiGrid} aria-label='Runtime stats'>
        <div class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Runtime</span>
            <Icon name='cpu' size={14} />
          </div>
          <div class={css.kpiValue}>Bun {runtime.bunVersion}</div>
          <div class={css.kpiMeta}>{runtime.platform} · {runtime.arch}</div>
        </div>

        <div class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Uptime</span>
            <Icon name='clock' size={14} />
          </div>
          <div class={css.kpiValue}>{formatUptime(runtime.uptimeSeconds)}</div>
          <div class={css.kpiMeta}>Current server process</div>
        </div>

        <div class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Memory (RSS)</span>
            <Icon name='pulse' size={14} />
          </div>
          <div class={css.kpiValue}>{formatBytes(runtime.rssBytes)}</div>
          <div class={css.kpiMeta}>
            Heap {formatBytes(runtime.heapUsedBytes)} / {formatBytes(runtime.heapTotalBytes)}
          </div>
        </div>

        <div class={css.kpiCard}>
          <div class={css.kpiTop}>
            <span>Database schema</span>
            <Icon name='database' size={14} />
          </div>
          <div class={css.kpiValue}>v{runtime.schemaVersion}</div>
          <div class={css.kpiMeta}>{runtime.tableCount} tables discovered</div>
        </div>
      </section>

      <div class={css.splitGrid}>
        <section class={css.card}>
          <header class={css.cardHead}>
            <div>
              <h2 class={css.cardTitle}>Core admin tables</h2>
              <p class={css.cardSub}>Live row counts for workspace foundation tables</p>
            </div>
            <span class={css.badgeOk}>Healthy</span>
          </header>
          <div class={`${css.listHead} ${css.systemRowCols}`}>
            <span>Table</span>
            <span>Rows</span>
            <span class={css.hideMd}>Purpose</span>
          </div>
          <div class={css.list}>
            {coreCounts.map((item) => (
              <div class={`${css.listRow} ${css.systemRowCols}`}>
                <span class={css.mono}>{item.table}</span>
                <span class={css.mono}>{item.rows}</span>
                <span class={`${css.hint} ${css.hideMd}`}>{item.description}</span>
              </div>
            ))}
          </div>
        </section>

        <div class={css.form}>
          <section class={css.card}>
            <header class={css.cardHead}>
              <div>
                <h2 class={css.cardTitle}>Maintenance tasks</h2>
                <p class={css.cardSub}>Safe housekeeping operations</p>
              </div>
            </header>
            <div class={css.cardPad}>
              <div class={css.kvRow}>
                <div class={css.personMeta}>
                  <span class={css.settingTitle}>Expired sessions</span>
                  <span class={css.hint}>{expiredSessions} stale records ready to clear</span>
                </div>
                <Form action={purgeExpiredFromSystemAction}>
                  <button
                    type='submit'
                    class={css.ghostBtn}
                    disabled={expiredSessions === 0}
                  >
                    Purge
                  </button>
                </Form>
              </div>

              <div class={css.kvRow}>
                <div class={css.personMeta}>
                  <span class={css.settingTitle}>Maintenance mode</span>
                  <span class={css.hint}>
                    {settings.maintenance_mode === 'true' ? 'Enabled in General settings' : 'Workspace is open'}
                  </span>
                </div>
                <a href='/admin/settings' class={css.ghostBtn}>Configure</a>
              </div>

              <div class={css.kvRow}>
                <div class={css.personMeta}>
                  <span class={css.settingTitle}>Core JSON backup</span>
                  <span class={css.hint}>Exports settings, invites, audit log & members (no secrets)</span>
                </div>
                <button
                  type='button'
                  class={css.primaryBtn}
                  data-payload-id='system-backup-payload'
                  data-filename={`dforum-admin-backup-${new Date().toISOString().slice(0, 10)}.json`}
                  onclick={browser.downloadPayload}
                >
                  Export
                </button>
              </div>
            </div>
          </section>

          <section class={css.card}>
            <header class={css.cardHead}>
              <div>
                <h2 class={css.cardTitle}>Database table inventory</h2>
                <p class={css.cardSub}>All {tables.length} tables currently registered in SQL</p>
              </div>
            </header>
            <div class={css.cardPad}>
              <div class={css.tagWrap}>
                {tables.map((name) => (
                  <span class={css.tableChip} title={name}>{name}</span>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      <pre id='system-backup-payload' hidden>{backupJson}</pre>
    </AdminLayout>
  )
}
