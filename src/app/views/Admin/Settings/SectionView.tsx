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

function liveSectionSummary(
  sectionKey: string,
  records: SettingRecord[]
): { dot: string; text: string } | null {
  const map = new Map(records.map((r) => [r.key, r.value]))
  if (sectionKey === 'access') {
    if (map.get('allow_registration') !== 'true') {
      return {
        dot: css.statusDotWarn,
        text: 'New sign-ups are paused. Only existing members and admins can sign in.'
      }
    }
    const role = map.get('default_role') || 'Member'
    if (map.get('require_invite_code') === 'true') {
      return {
        dot: css.statusDotAccent,
        text: `Invite-only: visitors need an open code to join. Default role is ${role}.`
      }
    }
    return {
      dot: css.statusDotDone,
      text: `Open sign-ups: anyone can create an account as ${role} without an invite code.`
    }
  }
  if (sectionKey === 'general') {
    if (map.get('maintenance_mode') === 'true') {
      return {
        dot: css.statusDotWarn,
        text: 'Maintenance mode is active. Sign-in displays your notice and sign-ups are paused.'
      }
    }
  }
  return null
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
  const groups = groupSettings(records)
  const summary = liveSectionSummary(sectionKey, records)

  return (
    <AdminLayout
      title={title}
      parent={{ label: 'Settings', href: '/admin/settings' }}
      activePath={`/admin/settings/${sectionKey}`}
      admin={admin}
    >
      {summary ? (
        <div class={css.statusStrip}>
          <span class={summary.dot} />
          <span>{summary.text}</span>
        </div>
      ) : null}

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

          {groups.map((group) => {
            const groupIcon = group.items[0]?.icon || section?.icon || 'sliders-horizontal'
            return (
              <section class={base.card}>
                <div class={base.cardHead}>
                  <span class={css.rowIcon}>
                    <Icon name={groupIcon} size={14} />
                  </span>
                  <div class={base.cardHeadText}>
                    <h2 class={base.cardTitle}>{group.label}</h2>
                  </div>
                </div>
                <div class={css.rowList}>
                  {group.items.map((record) => <SettingField record={record} />)}
                </div>
              </section>
            )
          })}

          <SettingsSaveBar />
        </Form>
      )}

      {showExport ? await ExportDataCard() : null}
    </AdminLayout>
  )
}
