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

const CATEGORY_META: Record<string, { label: string; dot: string }> = {
  security: { label: 'Security', dot: `${css.dot} ${css.dotSecurity}` },
  members: { label: 'Members', dot: `${css.dot} ${css.dotMembers}` },
  invites: { label: 'Invites', dot: `${css.dot} ${css.dotInvites}` },
  sessions: { label: 'Sessions', dot: css.dot },
  settings: { label: 'Settings', dot: `${css.dot} ${css.dotSettings}` }
}

function parseMetaPairs(raw: string): Array<[string, string]> {
  try {
    const obj: unknown = JSON.parse(raw)
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return []
    return Object.entries(obj as Record<string, unknown>).map(([k, v]) => [
      k,
      Array.isArray(v) ? v.join(', ') : String(v)
    ])
  } catch {
    return []
  }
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
      time: new Date(e.created_at * 1000).toISOString(),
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
        <button
          type='button'
          class={base.ghostBtn}
          data-payload-id='audit-export-json'
          data-filename={`admin-activity-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={browser.downloadPayload}
        >
          <Icon name='download-simple' size={13} />
          <span>Export</span>
        </button>
      }
    >
      <div class={css.filterBar}>
        <form method='get' action='/admin/audit'>
          {category !== 'all' ? <input type='hidden' name='category' value={category} /> : null}
          <label class={base.searchPill}>
            <Icon name='magnifying-glass' size={14} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Search activity…'
              aria-label='Search activity'
            />
          </label>
        </form>

        <nav class={css.tabRow} aria-label='Filter by category'>
          <a
            href={filterHref('all')}
            class={category === 'all' ? `${css.tab} ${css.tabActive}` : css.tab}
          >
            <span>All</span>
            <span class={css.tabCount}>{counts.all ?? 0}</span>
          </a>
          {AUDIT_CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat]
            return (
              <a
                href={filterHref(cat)}
                class={category === cat ? `${css.tab} ${css.tabActive}` : css.tab}
              >
                <span>{meta?.label ?? cat}</span>
                <span class={css.tabCount}>{counts[cat] ?? 0}</span>
              </a>
            )
          })}
        </nav>
      </div>

      {entries.length === 0 ? (
        <div class={base.empty}>
          <span class={base.emptyTitle}>No matching activity events</span>
          {q || category !== 'all' ? (
            <a href='/admin/audit' class={base.ghostBtn}>Reset filters</a>
          ) : null}
        </div>
      ) : (
        <div class={css.timeline}>
          {entries.map((entry) => {
            const meta = CATEGORY_META[entry.category] ?? { label: entry.category, dot: css.dot }
            const metaPairs = parseMetaPairs(entry.metadata)
            return (
              <article class={css.event}>
                <span class={meta.dot} />

                <div class={css.eventBody}>
                  <span class={css.eventSummary}>{entry.summary}</span>
                  <div class={css.eventMeta}>
                    <span>{entry.actor_name}</span>
                    <span>·</span>
                    <span>{meta.label}</span>
                    <span>·</span>
                    <span class={base.mono}>{entry.target_label}</span>
                  </div>

                  {metaPairs.length > 0 ? (
                    <details class={css.details}>
                      <summary class={css.detailsToggle}>
                        <Icon name='caret-right' size={10} />
                        <span>Details</span>
                      </summary>
                      <div class={css.metaGrid}>
                        <div class={css.metaCell}>
                          <span class={css.metaKey}>Action</span>
                          <span class={css.metaVal}>{entry.action}</span>
                        </div>
                        <div class={css.metaCell}>
                          <span class={css.metaKey}>Time</span>
                          <span class={css.metaVal}>{formatTimestamp(entry.created_at)}</span>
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

                <span class={css.eventTime} title={formatTimestamp(entry.created_at)}>
                  {formatRelativeTime(entry.created_at)}
                </span>
              </article>
            )
          })}
        </div>
      )}

      <pre id='audit-export-json' hidden>{exportJson}</pre>
    </AdminLayout>
  )
}
