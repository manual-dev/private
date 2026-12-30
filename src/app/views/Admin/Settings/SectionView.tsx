import { getContext, setCsrfCookie } from '#context'
import { Card, EmptyState } from '#sense'
import {
  listSettingRecords,
  listSettingSections
} from '../../../lib/workspace.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import { buildSectionStatus } from '../shared/settings.ts'
import { ExportDataCard, SettingField } from './parts.tsx'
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
  return Array.from(groups.entries()).map(([label, items]) => ({
    label,
    items
  }))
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

  setCsrfCookie(getContext())

  const [sections, records] = await Promise.all([
    listSettingSections(),
    listSettingRecords({ section: sectionKey })
  ])
  const section = sections.find((s) => s.key === sectionKey)
  const title = section?.title ?? sectionKey
  const groups = groupSettings(records)
  const status = buildSectionStatus(sectionKey, records)

  return (
    <AdminLayout
      title={title}
      parent={{ label: 'Settings', href: '/admin/settings' }}
      activePath={`/admin/settings/${sectionKey}`}
      admin={admin}
    >
      {status ? (
        <div
          class={css.statusStrip}
          data-status-strip={sectionKey}
        >
          <span
            class={css.statusDot}
            data-status-dot=''
            data-tone={status.tone}
          />
          <span data-status-text=''>{status.text}</span>
        </div>
      ) : null}

      {records.length === 0 ? (
        <Card>
          <EmptyState
            icon='sliders-horizontal'
            title='No settings configured for this section'
          />
        </Card>
      ) : (
        <div class={css.groupStack}>
          {groups.map((group) => (
            <section class={css.group}>
              <h2 class={css.groupTitle}>{group.label}</h2>
              <Card>
                <div class={css.rowList}>
                  {group.items.map((record) => (
                    <SettingField record={record} />
                  ))}
                </div>
              </Card>
            </section>
          ))}
        </div>
      )}

      {showExport ? await ExportDataCard() : null}
    </AdminLayout>
  )
}
