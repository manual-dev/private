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

function sectionPreview(
  sectionKey: string,
  records: Array<{ key: string; value: string; input_type: string }>
): string {
  const map = new Map(records.map((r) => [r.key, r.value]))
  if (sectionKey === 'general') {
    const name = map.get('site_name') || ''
    const tz = map.get('default_timezone') || ''
    const maint = map.get('maintenance_mode') === 'true' ? ' · Maintenance' : ''
    return [name, tz].filter(Boolean).join(' · ') + maint
  }
  if (sectionKey === 'access') {
    const mode = map.get('allow_registration') !== 'true'
      ? 'Sign-ups paused'
      : map.get('require_invite_code') === 'true'
        ? 'Invite only'
        : 'Open'
    const minPw = map.get('min_password_length')
    const ttl = map.get('session_ttl_days')
    return [mode, minPw ? `${minPw}-char min` : '', ttl ? `${ttl}d sessions` : '']
      .filter(Boolean)
      .join(' · ')
  }
  const avatars = map.get('allow_custom_avatars') === 'true'
  const banners = map.get('allow_profile_banners') === 'true'
  const links = ['terms_url', 'privacy_url', 'code_of_conduct_url'].filter(
    (k) => (map.get(k) ?? '').trim().length > 0
  ).length
  const media =
    avatars && banners
      ? 'Avatars & banners'
      : avatars
        ? 'Avatars only'
        : banners
          ? 'Banners only'
          : 'Default avatars'
  return `${media} · ${links} policy link${links === 1 ? '' : 's'}`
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
      <div class={css.hubHeader}>
        <form method='get' action='/admin/settings' class={css.searchForm}>
          <label class={`${base.searchPill} ${css.searchLarge}`}>
            <Icon name='magnifying-glass' size={15} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Find a setting (invite, password, timezone, avatar)…'
              aria-label='Search all settings'
            />
          </label>
          {q ? (
            <a href='/admin/settings' class={base.ghostBtn}>Clear</a>
          ) : (
            <button type='submit' class={base.primaryBtn}>Search</button>
          )}
        </form>
      </div>

      {q ? (
        matchedRecords.length === 0 ? (
          <div class={base.card}>
            <div class={base.empty}>
              <Icon name='magnifying-glass' size={24} />
              <span class={base.emptyTitle}>{`No settings match "${q}"`}</span>
              <a href='/admin/settings' class={base.ghostBtn}>All settings</a>
            </div>
          </div>
        ) : (
          <Form action={saveSettingsAction} class={css.form}>
            <input type='hidden' name='section' value='' />
            <input type='hidden' name='return_to' value={`/admin/settings?q=${encodeURIComponent(q)}`} />

            <section class={base.card}>
              <div class={base.cardHead}>
                <span class={css.rowIcon}>
                  <Icon name='magnifying-glass' size={14} />
                </span>
                <div class={base.cardHeadText}>
                  <h2 class={base.cardTitle}>{`Results for "${q}"`}</h2>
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

            <SettingsSaveBar />
          </Form>
        )
      ) : (
        <>
          <section class={css.sectionGrid} aria-label='Setting sections'>
            {sections.map((section) => {
              const items = groupedBySection.get(section.key) ?? []
              return (
                <a href={`/admin/settings/${section.key}`} class={css.sectionCard}>
                  <div class={css.sectionCardTop}>
                    <span class={css.rowIcon}>
                      <Icon name={section.icon || 'sliders-horizontal'} size={16} />
                    </span>
                    <div class={css.sectionCardBody}>
                      <span class={css.sectionCardTitle}>{section.title}</span>
                      <span class={css.sectionCardPreview}>{sectionPreview(section.key, items)}</span>
                    </div>
                    <Icon name='caret-right' size={14} class={css.sectionCardCaret} />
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
