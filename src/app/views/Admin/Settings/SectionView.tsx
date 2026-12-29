import { Form, Icon } from '#ui'
import { listSettingRecords, listSettingSections } from '../../../lib/workspace.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { saveSettingsAction } from './api.ts'
import { ExportDataCard, SettingField, SettingsSaveBar } from './parts.tsx'
import * as css from './style.css'

import type { SettingRecord } from '../../../lib/workspace.ts'

export function groupSettings(records: SettingRecord[]): Array<{
  label: string
  items: SettingRecord[]
}> {
  const groups = new Map<string, SettingRecord[]>()
  for (const record of records) {
    const label = record.group_label || 'General'
    const list = groups.get(label) ?? []
    list.push(record)
    groups.set(label, list)
  }
  return Array.from(groups.entries()).map(([label, items]) => ({ label, items }))
}

export async function renderSettingsSection({
  sectionKey,
  showExport = false
}: {
  sectionKey: string
  showExport?: boolean
}) {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const [sections, records] = await Promise.all([
    listSettingSections(),
    listSettingRecords({ section: sectionKey })
  ])
  const section = sections.find((s) => s.key === sectionKey)
  const title = section?.title ?? sectionKey
  const subtitle = section?.subtitle ?? ''
  const groups = groupSettings(records)

  let lastUpdatedAt: number | null = null
  for (const rec of records) {
    if (rec.updated_at && (lastUpdatedAt === null || rec.updated_at > lastUpdatedAt)) {
      lastUpdatedAt = rec.updated_at
    }
  }

  return (
    <AdminLayout
      title={title}
      parent={{ label: 'Settings', href: '/admin/settings' }}
      activePath={`/admin/settings/${sectionKey}`}
      admin={admin}
    >
      <section class={css.hubHero}>
        <div class={css.hubHead}>
          <span class={base.eyebrow}>{`${records.length} setting${records.length === 1 ? '' : 's'}`}</span>
          <h1 class={css.hubTitle}>{title}</h1>
          {subtitle ? <p class={css.hubSub}>{subtitle}</p> : null}
        </div>
      </section>

      {records.length === 0 ? (
        <div class={base.card}>
          <div class={base.empty}>
            <Icon name='sliders-horizontal' size={24} />
            <span class={base.emptyTitle}>No settings configured for this section</span>
          </div>
        </div>
      ) : (
        <Form action={saveSettingsAction} class={css.form}>
          <input type='hidden' name='section' value={sectionKey} />
          <input type='hidden' name='return_to' value={`/admin/settings/${sectionKey}`} />

          {groups.map((group) => (
            <section class={base.card}>
              <div class={base.cardHead}>
                <span class={`${base.iconTileSm} ${base.iconTileAccent}`}>
                  <Icon name={section?.icon || 'sliders-horizontal'} size={14} />
                </span>
                <div class={base.cardHeadText}>
                  <h2 class={base.cardTitle}>{group.label}</h2>
                  <span class={base.cardSub}>
                    {`${group.items.length} option${group.items.length === 1 ? '' : 's'}`}
                  </span>
                </div>
              </div>
              <div class={css.rowList}>
                {group.items.map((record) => <SettingField record={record} />)}
              </div>
            </section>
          ))}

          <SettingsSaveBar lastUpdatedAt={lastUpdatedAt} />
        </Form>
      )}

      {showExport ? await ExportDataCard() : null}
    </AdminLayout>
  )
}
