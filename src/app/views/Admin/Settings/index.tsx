import { getContext, setCsrfCookie } from '#context'
import { Button, Card, EmptyState, SearchPill } from '#sense'
import { Icon } from '#ui'
import {
  listSettingRecords,
  listSettingSections
} from '../../../lib/workspace.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import { ExportDataCard, SettingField } from './parts.tsx'
import * as css from './style.css'

export const route = '/admin/settings'

function accessModeLabel(map: Map<string, string>): string {
  if (map.get('allow_registration') !== 'true') {
    return 'Sign-ups paused'
  }
  if (map.get('require_invite_code') === 'true') {
    return 'Invite only'
  }
  return 'Open'
}

function mediaSummaryLabel(
  avatars: boolean,
  banners: boolean
): string {
  if (avatars && banners) {
    return 'Avatars & banners'
  }
  if (avatars) {
    return 'Avatars only'
  }
  if (banners) {
    return 'Banners only'
  }
  return 'Default avatars'
}

function sectionPreview(
  sectionKey: string,
  records: Array<{ key: string; value: string; input_type: string }>
): string {
  const map = new Map(records.map((r) => [r.key, r.value]))
  if (sectionKey === 'general') {
    const name = map.get('site_name') || ''
    const tz = map.get('default_timezone') || ''
    const maint =
      map.get('maintenance_mode') === 'true' ? ' · Maintenance' : ''
    return [name, tz].filter(Boolean).join(' · ') + maint
  }
  if (sectionKey === 'access') {
    const mode = accessModeLabel(map)
    const minPw = map.get('min_password_length')
    const ttl = map.get('session_ttl_days')
    return [
      mode,
      minPw ? `${minPw}-char min` : '',
      ttl ? `${ttl}d sessions` : ''
    ]
      .filter(Boolean)
      .join(' · ')
  }
  const avatars = map.get('allow_custom_avatars') === 'true'
  const banners = map.get('allow_profile_banners') === 'true'
  const links = [
    'terms_url',
    'privacy_url',
    'code_of_conduct_url'
  ].filter((k) => (map.get(k) ?? '').trim().length > 0).length
  const media = mediaSummaryLabel(avatars, banners)
  return `${media} · ${links} policy link${links === 1 ? '' : 's'}`
}

export default async function AdminSettingsHubView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  setCsrfCookie(getContext())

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
        <form
          method='get'
          action='/admin/settings'
          class={css.searchForm}
        >
          <SearchPill
            name='q'
            value={q}
            lg
            placeholder='Find a setting (invite, password, timezone, avatar)…'
            ariaLabel='Search all settings'
          />
          {q ? (
            <Button
              ghost
              href='/admin/settings'
            >
              Clear
            </Button>
          ) : (
            <Button
              type='submit'
              primary
            >
              Search
            </Button>
          )}
        </form>
      </div>

      {q && matchedRecords.length === 0 ? (
        <Card>
          <EmptyState
            icon='magnifying-glass'
            title={`No settings match "${q}"`}
            action={
              <Button
                ghost
                sm
                href='/admin/settings'
              >
                All settings
              </Button>
            }
          />
        </Card>
      ) : null}

      {q && matchedRecords.length > 0 ? (
        <section class={css.group}>
          <h2 class={css.groupTitle}>{`Results for "${q}"`}</h2>
          <Card>
            <div class={css.rowList}>
              {matchedRecords.map((record) => (
                <SettingField
                  record={record}
                  sectionBadge={
                    sectionMap.get(record.section)?.title ??
                    record.section
                  }
                />
              ))}
            </div>
          </Card>
        </section>
      ) : null}

      {!q ? (
        <>
          <section
            class={css.sectionGrid}
            aria-label='Setting sections'
          >
            {sections.map((section) => {
              const items = groupedBySection.get(section.key) ?? []
              return (
                <a
                  href={`/admin/settings/${section.key}`}
                  class={css.sectionCard}
                >
                  <div class={css.sectionCardTop}>
                    <div class={css.sectionCardBody}>
                      <span class={css.sectionCardTitle}>
                        {section.title}
                      </span>
                      <span class={css.sectionCardPreview}>
                        {sectionPreview(section.key, items)}
                      </span>
                    </div>
                    <Icon
                      name='caret-right'
                      size={14}
                      class={css.sectionCardCaret}
                    />
                  </div>
                </a>
              )
            })}
          </section>

          {await ExportDataCard()}
        </>
      ) : null}
    </AdminLayout>
  )
}
