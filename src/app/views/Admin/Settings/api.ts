import { requireAdmin } from '../../../lib/auth.ts'
import {
  MIME_GROUP_OPTIONS,
  saveAdminSettingsSection,
  validateAndExtractSection
} from '../settings.ts'
import { ADMIN_SETTINGS_TABS, redirectWithNotice } from '../types.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type { SettingsSectionKey } from '../types.ts'

const SECTION_KEYS = new Set<SettingsSectionKey>(
  ADMIN_SETTINGS_TABS.map((t) => t.key)
)

function sectionPath(section: SettingsSectionKey): string {
  return ADMIN_SETTINGS_TABS.find((t) => t.key === section)?.href ?? '/admin/settings'
}

export async function saveSettingsAction({ data }: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/settings', { error: 'Administrator access required.' })
  }

  const rawSection = typeof data.section === 'string' ? data.section.trim() : 'general'
  const section: SettingsSectionKey = SECTION_KEYS.has(rawSection as SettingsSectionKey)
    ? (rawSection as SettingsSectionKey)
    : 'general'
  const targetPath = sectionPath(section)

  const selectedMimeGroups: string[] = []
  if (section === 'storage') {
    for (const group of MIME_GROUP_OPTIONS) {
      const value = data[`mime_${group}`]
      if (value === 'true' || value === 'on' || value === '1') {
        selectedMimeGroups.push(group)
      }
    }
  }

  const validated = validateAndExtractSection(section, data, selectedMimeGroups)
  if ('error' in validated) {
    return redirectWithNotice(targetPath, { error: validated.error })
  }

  const saved = await saveAdminSettingsSection(section, validated.values, admin)
  if ('error' in saved) {
    return redirectWithNotice(targetPath, { error: saved.error })
  }

  if (saved.changedKeys.length === 0) {
    return redirectWithNotice(targetPath, { saved: 'No changes detected — settings are up to date.' })
  }

  return redirectWithNotice(targetPath, {
    saved: `Saved ${saved.changedKeys.length} setting${saved.changedKeys.length === 1 ? '' : 's'}.`
  })
}
