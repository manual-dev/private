import { getContext } from '#context'
import { Icon } from '#ui'
import { AUDIT_CATEGORIES, formatRelativeTime, formatTimestamp } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { listAuditEntries } from './data.ts'
import * as css from './style.css'

export const route = '/admin/audit'

export default async function AdminAuditView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const q = url.searchParams.get('q') ?? ''
  const category = url.searchParams.get('category') ?? 'all'
  const openEntryId = url.searchParams.get('entry') ?? ''

  const { entries, counts } = await listAuditEntries({ q, category })

  const tabHref = (nextCat: string) => {
    const params = new URLSearchParams()
    if (nextCat !== 'all') params.set('category', nextCat)
    if (q) params.set('q', q)
    const qs = params.toString()
    return qs ? `/admin/audit?${qs}` : '/admin/audit'
  }

  const exportJson = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      filter: { category, query: q || null },
      entries: entries.map((e) => ({
        at: new Date(e.created_at * 1000).toISOString(),
        actor: `${e.actor_name} (${e.actor_handle})`,
        category: e.category,
        action: e.action,
        target: e.target_label,
        summary: e.summary
      }))
    },
    null,
    2
  )

  return (
    <AdminLayout
      title='Activity'
      activePath='/admin/audit'
      admin={admin}
      wide
      actions={
        <button
          type='button'
          class={base.ghostBtn}
          data-payload-id='activity-export-data'
          data-filename={`activity-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={browser.downloadPayload}
        >
          Export
        </button>
      }
    >
      <div class={base.toolbar}>
        <nav class={base.filterTabs} aria-label='Filter activity'>
          <a
            href={tabHref('all')}
            class={category === 'all' ? `${base.filterTab} ${base.filterTabActive}` : base.filterTab}
          >
            <span>All</span>
            <span class={base.filterCount}>{counts.all ?? 0}</span>
          </a>
          {AUDIT_CATEGORIES.filter((cat) => (counts[cat] ?? 0) > 0 || category === cat).map((cat) => (
            <a
              href={tabHref(cat)}
              class={category === cat ? `${base.filterTab} ${base.filterTabActive}` : base.filterTab}
            >
              <span>{cat[0]!.toUpperCase() + cat.slice(1)}</span>
              <span class={base.filterCount}>{counts[cat] ?? 0}</span>
            </a>
          ))}
        </nav>

        <form method='get' action='/admin/audit' class={base.searchForm}>
          {category !== 'all' ? <input type='hidden' name='category' value={category} /> : null}
          <label class={base.searchWrap}>
            <Icon name='magnifying-glass' size={13} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Search activity…'
              class={base.searchInput}
            />
          </label>
          <button type='submit' class={base.ghostBtn}>Search</button>
        </form>
      </div>

      <section class={base.ledger}>
        <div class={`${base.ledgerHead} ${css.entrySummary}`}>
          <span>Event</span>
          <span class={base.hideSm}>By</span>
          <span>When</span>
        </div>
        {entries.length === 0 ? (
          <div class={base.empty}>
            <span class={base.emptyTitle}>No matching events</span>
            <span>Try broadening your search or choosing another filter.</span>
          </div>
        ) : (
          entries.map((entry) => (
            <details class={css.entry} open={openEntryId === entry.id}>
              <summary class={css.entrySummary}>
                <span class={css.entryTitle}>{entry.summary}</span>
                <span class={`${css.entryActor} ${base.hideSm}`}>{entry.actor_name}</span>
                <span class={base.mono}>{formatRelativeTime(entry.created_at)}</span>
              </summary>
              <div class={css.entryBody}>
                <div class={css.metaItem}>
                  <span class={css.metaKey}>Changed by</span>
                  <span>{entry.actor_name} ({entry.actor_handle})</span>
                </div>
                <div class={css.metaItem}>
                  <span class={css.metaKey}>Category</span>
                  <span>{entry.category[0]!.toUpperCase() + entry.category.slice(1)}</span>
                </div>
                <div class={css.metaItem}>
                  <span class={css.metaKey}>Target</span>
                  <span>{entry.target_label}</span>
                </div>
                <div class={css.metaItem}>
                  <span class={css.metaKey}>Exact time</span>
                  <span>{formatTimestamp(entry.created_at)}</span>
                </div>
              </div>
            </details>
          ))
        )}
      </section>

      <pre id='activity-export-data' hidden>{exportJson}</pre>
    </AdminLayout>
  )
}
