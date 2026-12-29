import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { listSettingRecords, listSettingSections } from '../../../lib/workspace.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { saveSettingsAction } from './api.ts'
import { ExportDataCard, SettingField, SettingsSaveBar } from './parts.tsx'
import * as css from './style.css'

export const route = '/admin/settings'

function sectionSummary(
  sectionKey: string,
  records: Array<{ key: string; value: string; input_type: string }>
): { label: string; pill: string } {
  const map = new Map(records.map((r) => [r.key, r.value]))
  if (sectionKey === 'general') {
    const maint = map.get('maintenance_mode') === 'true'
    return maint
      ? { label: 'Maintenance on', pill: base.pillWarn }
      : { label: 'Live', pill: base.pillDone }
  }
  if (sectionKey === 'access') {
    if (map.get('allow_registration') !== 'true') {
      return { label: 'Sign-ups paused', pill: base.pillDel }
    }
    if (map.get('require_invite_code') === 'true') {
      return { label: 'Invite only', pill: base.pillAccent }
    }
    return { label: 'Open sign-ups', pill: base.pillDone }
  }
  const configured = records.filter((r) => r.value.trim().length > 0 && r.value !== 'false').length
  return {
    label: `${configured} configured`,
    pill: configured > 0 ? base.pillDone : base.pill
  }
}

export default async function AdminSettingsHubView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const q = url.searchParams.get('q')?.trim() ?? ''

  const [sections, allRecords, matchedRecords] = await Promise.all([
    listSettingSections(),
    listSettingRecords(),
    q ? listSettingRecords({ q }) : Promise.resolve([])
  ])

  const sectionMap = new Map(sections.map((s) => [s.key, s]))
  const groupedBySection = new Map<string, typeof allRecords>()
  for (const rec of allRecords) {
    const bucket = groupedBySection.get(rec.section) ?? []
    bucket.push(rec)
    groupedBySection.set(rec.section, bucket)
  }

  return (
    <AdminLayout
      title='Settings'
      activePath='/admin/settings'
      admin={admin}
    >
      <section class={css.hubHero}>
        <div class={css.hubHead}>
          <span class={base.eyebrow}>Workspace configuration</span>
          <h1 class={css.hubTitle}>Settings</h1>
          <p class={css.hubSub}>
            {`Search across ${allRecords.length} live settings stored in your database, or drill into a section below.`}
          </p>
        </div>

        <form method='get' action='/admin/settings' class={css.searchForm}>
          <label class={`${base.searchPill} ${css.searchLarge}`}>
            <Icon name='magnifying-glass' size={15} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Search any setting (e.g. invite, password, timezone, avatar)…'
              aria-label='Search all settings'
            />
          </label>
          {q ? (
            <a href='/admin/settings' class={base.ghostBtn}>Clear</a>
          ) : (
            <button type='submit' class={base.primaryBtn}>Search</button>
          )}
        </form>
      </section>

      {q ? (
        matchedRecords.length === 0 ? (
          <div class={base.card}>
            <div class={base.empty}>
              <Icon name='magnifying-glass' size={24} />
              <span class={base.emptyTitle}>{`No settings match "${q}"`}</span>
              <a href='/admin/settings' class={base.ghostBtn}>Browse all sections</a>
            </div>
          </div>
        ) : (
          <Form action={saveSettingsAction} class={css.form}>
            <input type='hidden' name='section' value='' />
            <input type='hidden' name='return_to' value={`/admin/settings?q=${encodeURIComponent(q)}`} />

            <section class={base.card}>
              <div class={base.cardHead}>
                <span class={`${base.iconTileSm} ${base.iconTileAccent}`}>
                  <Icon name='magnifying-glass' size={14} />
                </span>
                <div class={base.cardHeadText}>
                  <h2 class={base.cardTitle}>{`${matchedRecords.length} match${matchedRecords.length === 1 ? '' : 'es'} for "${q}"`}</h2>
                  <span class={base.cardSub}>Edit and save directly from search results</span>
                </div>
              </div>
              <div class={css.rowList}>
                {matchedRecords.map((record) => (
                  <SettingField
                    record={record}
                    sectionBadge={sectionMap.get(record.section)?.title ?? record.section}
                  />
                ))}
              </div>
            </section>

            <SettingsSaveBar lastUpdatedAt={null} />
          </Form>
        )
      ) : (
        <>
          <section class={css.sectionGrid} aria-label='Setting sections'>
            {sections.map((section) => {
              const items = groupedBySection.get(section.key) ?? []
              const summary = sectionSummary(section.key, items)
              return (
                <a href={`/admin/settings/${section.key}`} class={css.sectionCard}>
                  <div class={css.sectionCardTop}>
                    <span class={`${base.iconTileLg} ${base.iconTileAccent}`}>
                      <Icon name={section.icon || 'sliders-horizontal'} size={18} />
                    </span>
                    <div class={css.sectionCardBody}>
                      <span class={css.sectionCardTitle}>{section.title}</span>
                      <span class={css.sectionCardSub}>{section.subtitle}</span>
                    </div>
                    <Icon name='caret-right' size={15} class={css.sectionCardCaret} />
                  </div>
                  <div class={css.sectionCardFoot}>
                    <span class={summary.pill}>
                      <span class={base.dot} />
                      <span>{summary.label}</span>
                    </span>
                    <span class={base.mono}>
                      {`${items.length} setting${items.length === 1 ? '' : 's'}`}
                    </span>
                  </div>
                </a>
              )
            })}
          </section>

          {await ExportDataCard()}
        </>
      )}
    </AdminLayout>
  )
}
