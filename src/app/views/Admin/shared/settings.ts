import { sql, transaction } from '#database'
import {
  listSettingRecords,
  parseSettingOptions
} from '../../../lib/workspace.ts'
import { isSafeUrl } from './audit.ts'

import type { SettingRecord } from '../../../lib/workspace.ts'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function validateRecordValue(
  record: SettingRecord,
  rawValue: unknown
): { value: string } | { error: string } {
  if (record.input_type === 'toggle') {
    return {
      value:
        rawValue === 'true' || rawValue === 'on' || rawValue === '1'
          ? 'true'
          : 'false'
    }
  }

  const text = readString(rawValue)
  if (record.is_required === 1 && !text) {
    return { error: `${record.label} is required.` }
  }

  if (record.input_type === 'email') {
    if (text && !EMAIL_PATTERN.test(text)) {
      return { error: `${record.label} must be a valid email address.` }
    }
    return { value: text.slice(0, 160) }
  }

  if (record.input_type === 'url') {
    if (!isSafeUrl(text)) {
      return { error: `${record.label} must start with https://, http://, or /.` }
    }
    return { value: text.slice(0, 240) }
  }

  if (record.input_type === 'number') {
    const parsed = Number(text)
    if (!Number.isFinite(parsed)) {
      return { error: `${record.label} must be a valid number.` }
    }
    const min = record.min_val ?? Number.MIN_SAFE_INTEGER
    const max = record.max_val ?? Number.MAX_SAFE_INTEGER
    return { value: String(Math.max(min, Math.min(max, Math.round(parsed)))) }
  }

  if (record.input_type === 'select') {
    const allowed = parseSettingOptions(record.options_json)
    if (allowed.length > 0 && !allowed.includes(text)) {
      return { error: `Choose a valid option for ${record.label}.` }
    }
    return { value: text }
  }

  const maxLen = record.input_type === 'textarea' ? 500 : 300
  return { value: text.slice(0, maxLen) }
}

export async function saveSettingsFromDb(
  sectionKey: string,
  data: Record<string, unknown>,
  actor: { id: string; name: string; handle: string }
): Promise<{ changedLabels: string[] } | { error: string }> {
  const records = await listSettingRecords(
    sectionKey ? { section: sectionKey } : undefined
  )
  if (records.length === 0) {
    return { error: 'Unknown settings section.' }
  }

  const targetRecords = records.filter((record) =>
    record.input_type === 'toggle'
      ? `__present_${record.key}` in data || record.key in data
      : record.key in data
  )
  if (targetRecords.length === 0) {
    return { changedLabels: [] }
  }

  const updates: Array<{ record: SettingRecord; value: string }> = []
  for (const record of targetRecords) {
    const result = validateRecordValue(record, data[record.key])
    if ('error' in result) {
      return result
    }
    updates.push({ record, value: result.value })
  }

  const changed = updates.filter((u) => u.record.value !== u.value)
  if (changed.length === 0) {
    return { changedLabels: [] }
  }

  const now = Math.floor(Date.now() / 1000)
  const [, err] = await transaction(async () => {
    for (const item of changed) {
      await sql`
        UPDATE admin_settings
        SET value = ${item.value}, updated_at = ${now}, updated_by = ${actor.id}
        WHERE key = ${item.record.key}
      `
    }

    const auditId = `aud-${crypto.randomUUID()}`
    const labels = changed.map((c) => c.record.label)
    const summary = `Updated ${labels.join(', ')}.`
    const metadata = JSON.stringify({
      section: sectionKey || 'search',
      changedKeys: changed.map((c) => c.record.key)
    })
    await sql`
      INSERT INTO admin_audit_logs (
        id, actor_id, actor_name, actor_handle, action, category,
        target_type, target_id, target_label, summary, metadata, created_at
      ) VALUES (
        ${auditId}, ${actor.id}, ${actor.name}, ${actor.handle},
        'settings.updated', 'settings', 'settings', ${sectionKey || 'settings'},
        ${sectionKey || 'Settings'}, ${summary}, ${metadata}, ${now}
      )
    `
  })

  if (err) {
    return { error: 'Could not save settings right now.' }
  }

  return { changedLabels: changed.map((c) => c.record.label) }
}
