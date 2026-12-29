import { requireAdmin } from '../../../lib/auth.ts'
import { redirectWithNotice } from '../shared/audit.ts'
import {
  extractSettingsSection,
  saveSettingsSection,
  SETTINGS_SECTIONS
} from '../shared/settings.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'
import type { SettingsSectionKey } from '../shared/settings.ts'

const ALLOWED_SECTIONS = new Set<SettingsSectionKey>(
  SETTINGS_SECTIONS.map((s) => s.key)
)

function pathForSection(section: SettingsSectionKey): string {
  return SETTINGS_SECTIONS.find((s) => s.key === section)?.href ?? '/admin/settings'
}

export async function saveSettingsAction({ data }: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/settings', { error: 'Administrator access required.' })
  }

  const raw = typeof data.section === 'string' ? data.section.trim() : 'general'
  const section: SettingsSectionKey = ALLOWED_SECTIONS.has(raw as SettingsSectionKey)
    ? (raw as SettingsSectionKey)
    : 'general'
  const target = pathForSection(section)

  const extracted = extractSettingsSection(section, data)
  if ('error' in extracted) {
    return redirectWithNotice(target, { error: extracted.error })
  }

  const saved = await saveSettingsSection(section, extracted.values, admin)
  if ('error' in saved) {
    return redirectWithNotice(target, { error: saved.error })
  }

  return redirectWithNotice(target, {
    saved: saved.changedKeys.length === 0 ? 'Already up to date.' : 'Settings saved.'
  })
}
