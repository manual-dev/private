import { getOrm, idStr } from '#db'
import { getContext } from '#context'
import { Button, EmptyState, Mono, SearchPill } from '#sense'
import { Icon } from '#ui'
import { toMs } from '../../../lib/format.ts'
import {
  AUDIT_CATEGORIES,
  formatRelativeTime,
  formatTimestamp
} from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as sharedBrowser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as css from './style.css'

import type { AuditEntry } from '../shared/audit.ts'

export const route = '/admin/audit'

const CATEGORY_LABELS: Record<string, string> = {
  security: 'Security',
  members: 'Members',
  invites: 'Invites',
  sessions: 'Sessions',
  settings: 'Settings'
}

async function listAuditEntries(filters: {
  q?: string
  category?: string
}) {
  const q = (filters.q ?? '').trim().toLowerCase()
  const category = filters.category ?? 'all'

  const db = await getOrm()
  const rows = await db
    .select('admin_audit_log')
    .orderBy((a) => a.created_at, 'DESC')
    .limit(200)
    .return((a) => ({
      id: a.id,
      actor: a.actor,
      actor_name: a.actor_name,
      actor_handle: a.actor_handle,
      action: a.action,
      category: a.category,
      target_type: a.target_type,
      target_id: a.target_id,
      target_label: a.target_label,
      summary: a.summary,
      metadata: a.metadata,
      created_at: a.created_at
    }))

  const all: AuditEntry[] = rows.map((row) => {
    const ms = toMs(row.created_at)
    return {
      ...row,
      id: idStr(row.id),
      actor: row.actor ? idStr(row.actor) : null,
      metadata:
        row.metadata && typeof row.metadata === 'object'
          ? (row.metadata as Record<string, unknown>)
          : {},
      created_at: ms > 0 ? new Date(ms).toISOString() : ''
    }
  })
  const counts: Record<string, number> = { all: all.length }
  for (const row of all) {
    counts[row.category] = (counts[row.category] ?? 0) + 1
  }

  const entries = all.filter((row) => {
    if (category !== 'all' && row.category !== category) {
      return false
    }
    if (q) {
      const hay =
        `${row.actor_name} ${row.actor_handle} ${row.target_label} ${row.summary}`.toLowerCase()
      if (!hay.includes(q)) {
        return false
      }
    }
    return true
  })

  return { entries, counts, total: all.length }
}

function metaPairsFromObject(
  obj: Record<string, unknown> | null | undefined
): Array<[string, string]> {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return []
  }
  return Object.entries(obj).map(([k, v]) => [
    k,
    Array.isArray(v) ? v.join(', ') : String(v)
  ])
}

export default async function AdminAuditView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const q = url.searchParams.get('q')?.trim() ?? ''
  const category = url.searchParams.get('category')?.trim() || 'all'
  const { entries, counts } = await listAuditEntries({ q, category })

  const filterHref = (nextCat: string) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (nextCat !== 'all') params.set('category', nextCat)
    const qs = params.toString()
    return qs ? `/admin/audit?${qs}` : '/admin/audit'
  }

  const exportJson = JSON.stringify(
    entries.map((e) => ({
      time: e.created_at ? new Date(e.created_at).toISOString() : '',
      category: e.category,
      action: e.action,
      actor: `${e.actor_name} (${e.actor_handle})`,
      target: e.target_label,
      summary: e.summary
    })),
    null,
    2
  )

  return (
    <AdminLayout
      title='Activity'
      activePath='/admin/audit'
      admin={admin}
      actions={
        <Button
          ghost
          sm
          leading={
            <Icon
              name='download-simple'
              size={13}
            />
          }
          data-payload-id='audit-export-json'
          data-filename={`admin-activity-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={sharedBrowser.downloadPayload}
        >
          Export
        </Button>
      }
    >
      <div class={css.filterBar}>
        <form
          method='get'
          action='/admin/audit'
        >
          {category !== 'all' ? (
            <input
              type='hidden'
              name='category'
              value={category}
            />
          ) : null}
          <SearchPill
            name='q'
            value={q}
            placeholder='Search activity…'
            ariaLabel='Search activity'
          />
        </form>

        <nav
          class={css.tabRow}
          aria-label='Filter by category'
        >
          <a
            href={filterHref('all')}
            class={css.tab}
            data-active={category === 'all' ? 'true' : undefined}
          >
            <span>All</span>
            <span class={css.tabCount}>{counts.all ?? 0}</span>
          </a>
          {AUDIT_CATEGORIES.map((cat) => (
            <a
              href={filterHref(cat)}
              class={css.tab}
              data-active={category === cat ? 'true' : undefined}
            >
              <span>{CATEGORY_LABELS[cat] ?? cat}</span>
              <span class={css.tabCount}>{counts[cat] ?? 0}</span>
            </a>
          ))}
        </nav>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          title='No matching activity events'
          action={
            q || category !== 'all' ? (
              <Button
                ghost
                sm
                href='/admin/audit'
              >
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div class={css.timeline}>
          {entries.map((entry) => {
            const label =
              CATEGORY_LABELS[entry.category] ?? entry.category
            const metaPairs = metaPairsFromObject(entry.metadata)
            return (
              <article class={css.event}>
                <span
                  class={css.dot}
                  data-category={entry.category}
                />

                <div class={css.eventBody}>
                  <span class={css.eventSummary}>
                    {entry.summary}
                  </span>
                  <div class={css.eventMeta}>
                    <span>{entry.actor_name}</span>
                    <span>·</span>
                    <span>{label}</span>
                    <span>·</span>
                    <Mono>{entry.target_label}</Mono>
                  </div>

                  {metaPairs.length > 0 ? (
                    <details class={css.details}>
                      <summary class={css.detailsToggle}>
                        <Icon
                          name='caret-right'
                          size={10}
                        />
                        <span>Details</span>
                      </summary>
                      <div class={css.metaGrid}>
                        <div class={css.metaCell}>
                          <span class={css.metaKey}>Action</span>
                          <span class={css.metaVal}>
                            {entry.action}
                          </span>
                        </div>
                        <div class={css.metaCell}>
                          <span class={css.metaKey}>Time</span>
                          <span class={css.metaVal}>
                            {formatTimestamp(entry.created_at)}
                          </span>
                        </div>
                        {metaPairs.map(([key, value]) => (
                          <div class={css.metaCell}>
                            <span class={css.metaKey}>{key}</span>
                            <span class={css.metaVal}>{value}</span>
                          </div>
                        ))}
                      </div>
                    </details>
                  ) : null}
                </div>

                <span
                  class={css.eventTime}
                  title={formatTimestamp(entry.created_at)}
                >
                  {formatRelativeTime(entry.created_at)}
                </span>
              </article>
            )
          })}
        </div>
      )}

      <pre
        id='audit-export-json'
        hidden
      >
        {exportJson}
      </pre>
    </AdminLayout>
  )
}
