import { getContext } from '#context'
import { Icon } from '#ui'
import { WindowContext } from '../../Window/index.tsx'
import { getAdminAuditData } from '../api.ts'
import * as browser from '../browser.ts'
import { AdminGate, AdminLayout, resolveAdminGate } from '../layout.tsx'
import {
  AUDIT_CATEGORIES,
  formatRelativeTime,
  formatTimestamp,
  safeJsonPretty
} from '../types.ts'
import * as css from '../style.css'

export const route = '/admin/audit'

export default async function AdminAuditView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const q = url.searchParams.get('q') ?? ''
  const category = url.searchParams.get('category') ?? 'all'
  const selectedId = url.searchParams.get('entry') ?? ''

  const { entries, categoryCounts, total } = await getAdminAuditData({ q, category })
  const selected = selectedId
    ? entries.find((e) => e.id === selectedId) ?? null
    : entries[0] ?? null

  const exportPayload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      filter: { category, q: q || null },
      count: entries.length,
      entries
    },
    null,
    2
  )

  const buildHref = (nextCat: string, entryId?: string) => {
    const params = new URLSearchParams()
    if (nextCat !== 'all') params.set('category', nextCat)
    if (q) params.set('q', q)
    if (entryId) params.set('entry', entryId)
    const qs = params.toString()
    return qs ? `/admin/audit?${qs}` : '/admin/audit'
  }

  const context = selected ? (
    <WindowContext title='Event Details' label='Audit event details'>
      <div class={css.asideBody}>
        <div class={css.asideSection}>
          <div class={css.asideLabel}>Summary</div>
          <p class={css.cardTitle}>{selected.summary}</p>
          <div class={css.inlineBadges}>
            <span class={css.badgeAccent}>{selected.category}</span>
            <span class={css.mono}>{selected.action}</span>
          </div>
        </div>

        <div class={css.asideSection}>
          <div class={css.asideLabel}>Metadata</div>
          <div class={css.kvList}>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Actor</span>
              <span class={css.kvVal}>{selected.actor_name}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Handle</span>
              <span class={css.kvVal}>{selected.actor_handle}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Target type</span>
              <span class={css.kvVal}>{selected.target_type}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Target</span>
              <span class={css.kvVal}>{selected.target_label}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Timestamp</span>
              <span class={css.kvVal}>{formatTimestamp(selected.created_at)}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Event ID</span>
              <span class={css.mono}>{selected.id.slice(0, 14)}</span>
            </div>
          </div>
        </div>

        <div class={css.asideSection}>
          <div class={css.asideLabel}>JSON payload</div>
          <pre class={css.codeBlock}>{safeJsonPretty(selected.metadata)}</pre>
        </div>
      </div>
    </WindowContext>
  ) : undefined

  return (
    <AdminLayout
      title='Audit Log'
      subtitle={`${total} recorded events`}
      activePath='/admin/audit'
      admin={admin}
      context={context}
      wide
      headerActions={
        <button
          type='button'
          class={css.ghostBtn}
          data-payload-id='audit-export-payload'
          data-filename={`dforum-audit-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={browser.downloadPayload}
        >
          <Icon name='download-simple' size={14} />
          <span>Export JSON</span>
        </button>
      }
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Audit log</h1>
          <p class={css.pageSubtitle}>
            Chronological record of member changes, invites, sessions, storage actions, and settings updates.
          </p>
        </div>
      </div>

      <div class={css.toolbar}>
        <nav class={css.tabBar} aria-label='Audit category filters'>
          <a
            href={buildHref('all')}
            class={category === 'all' ? `${css.tab} ${css.tabActive}` : css.tab}
          >
            <span>All</span>
            <span class={css.tabCount}>{categoryCounts.all ?? 0}</span>
          </a>
          {AUDIT_CATEGORIES.filter((c) => (categoryCounts[c] ?? 0) > 0 || category === c).map((cat) => (
            <a
              href={buildHref(cat)}
              class={category === cat ? `${css.tab} ${css.tabActive}` : css.tab}
            >
              <span>{cat}</span>
              <span class={css.tabCount}>{categoryCounts[cat] ?? 0}</span>
            </a>
          ))}
        </nav>

        <form method='get' action='/admin/audit' class={css.searchForm}>
          {category !== 'all' ? <input type='hidden' name='category' value={category} /> : null}
          <label class={css.searchWrap}>
            <Icon name='magnifying-glass' size={14} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Search events...'
              class={css.searchInput}
            />
          </label>
          <button type='submit' class={css.ghostBtn}>Search</button>
        </form>
      </div>

      <section class={css.card}>
        <div class={`${css.listHead} ${css.auditRowCols}`}>
          <span>Actor</span>
          <span>Event</span>
          <span class={css.hideMd}>Category</span>
          <span class={css.hideMd}>When</span>
        </div>
        <div class={css.list}>
          {entries.length === 0 ? (
            <div class={css.empty}>
              <Icon name='clock-counter-clockwise' size={22} />
              <div class={css.emptyTitle}>No matching events</div>
              <span class={css.hint}>Adjust your search or category filter.</span>
            </div>
          ) : (
            entries.map((entry) => {
              const active = selected?.id === entry.id
              return (
                <a
                  href={buildHref(category, entry.id)}
                  class={active ? `${css.listRow} ${css.listRowActive} ${css.auditRowCols}` : `${css.listRow} ${css.auditRowCols}`}
                >
                  <div class={css.personMeta}>
                    <span class={css.personName}>{entry.actor_name}</span>
                    <span class={css.personSub}>{entry.actor_handle}</span>
                  </div>
                  <div class={css.personMeta}>
                    <span class={css.personName}>{entry.summary}</span>
                    <span class={css.mono}>{entry.action}</span>
                  </div>
                  <span class={`${css.badge} ${css.hideMd}`}>{entry.category}</span>
                  <span class={`${css.mono} ${css.hideMd}`}>{formatRelativeTime(entry.created_at)}</span>
                </a>
              )
            })
          )}
        </div>
      </section>

      <pre id='audit-export-payload' hidden>{exportPayload}</pre>
    </AdminLayout>
  )
}
