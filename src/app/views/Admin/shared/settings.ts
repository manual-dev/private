import { RecordId, getOrm, idStr } from '#db'
import {
  invalidateWorkspaceConfigCache,
  listSettingRecords
} from '../../../lib/workspace.ts'
import { isSafeUrl } from './audit.ts'

import type { SettingRecord } from '../../../lib/workspace.ts'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function actionUrl(fn: unknown, fallback: string): string {
  return (
    (fn as { __actionUrl?: string } | null)?.__actionUrl ?? fallback
  )
}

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
        rawValue === true ||
        rawValue === 'true' ||
        rawValue === 'on' ||
        rawValue === '1'
          ? 'true'
          : 'false'
    }
  }

  const text = readString(rawValue)
  if (record.is_required && !text) {
    return { error: `${record.label} is required.` }
  }

  if (record.input_type === 'email') {
    if (text && !EMAIL_PATTERN.test(text)) {
      return { error: 'Enter a valid email address.' }
    }
    return { value: text.slice(0, 160) }
  }

  if (record.input_type === 'url') {
    if (!isSafeUrl(text)) {
      return { error: 'URL must start with https://, http://, or /.' }
    }
    return { value: text.slice(0, 240) }
  }

  if (record.input_type === 'number') {
    const parsed = Number(text)
    if (!Number.isFinite(parsed)) {
      return { error: 'Enter a valid number.' }
    }
    const min = record.min_val ?? Number.MIN_SAFE_INTEGER
    const max = record.max_val ?? Number.MAX_SAFE_INTEGER
    return {
      value: String(Math.max(min, Math.min(max, Math.round(parsed))))
    }
  }

  if (record.input_type === 'select') {
    if (record.options.length > 0 && !record.options.includes(text)) {
      return { error: 'Choose a valid option.' }
    }
    return { value: text }
  }

  const maxLen = record.input_type === 'textarea' ? 500 : 300
  return { value: text.slice(0, maxLen) }
}

export function buildSectionStatus(
  sectionKey: string,
  records: SettingRecord[]
): { tone: 'done' | 'accent' | 'warn'; text: string } | null {
  const map = new Map(records.map((r) => [r.key, r.value]))
  if (sectionKey === 'access') {
    if (map.get('allow_registration') !== 'true') {
      return {
        tone: 'warn',
        text: 'New sign-ups are paused. Only existing members and admins can sign in.'
      }
    }
    const role = map.get('default_role') || 'Member'
    if (map.get('require_invite_code') === 'true') {
      return {
        tone: 'accent',
        text: `Invite-only: visitors need an open code to join. Default role is ${role}.`
      }
    }
    return {
      tone: 'done',
      text: `Open sign-ups: anyone can create an account as ${role} without an invite code.`
    }
  }
  if (sectionKey === 'general') {
    if (map.get('maintenance_mode') === 'true') {
      return {
        tone: 'warn',
        text: 'Maintenance mode is active. Sign-in displays your notice and sign-ups are paused.'
      }
    }
  }
  return null
}

export async function saveSingleSettingFromDb(
  key: string,
  rawValue: unknown,
  actor: { id: string; name: string; handle: string }
): Promise<
  | {
      key: string
      value: string
      changed: boolean
      section: string
      status: {
        tone: 'done' | 'accent' | 'warn'
        text: string
      } | null
    }
  | { error: string }
> {
  const cleanKey = key.trim()
  if (!cleanKey) {
    return { error: 'Missing setting key.' }
  }

  const all = await listSettingRecords()
  const record = all.find((r) => r.key === cleanKey)
  if (!record) {
    return { error: 'Unknown setting.' }
  }

  const validated = validateRecordValue(record, rawValue)
  if ('error' in validated) {
    return validated
  }

  const changed = record.value !== validated.value
  if (changed) {
    const db = await getOrm()
    const now = new Date()
    const actorRid = new RecordId('user', idStr(actor.id))
    const configRid = new RecordId('admin_config', 'main')
    const auditId = `aud-${crypto.randomUUID()}`
    const typedValue =
      record.input_type === 'toggle'
        ? validated.value === 'true'
        : record.input_type === 'number'
          ? Number(validated.value)
          : validated.value
    const summary = `Updated ${record.label}.`
    try {
      await db.batch(
        db
          .update('admin_setting')
          .set({
            value: validated.value,
            updated_at: now,
            updated_by: actorRid
          })
          .where((s) => s.key.eq(record.key)),
        db
          .update('admin_config')
          .merge({
            [record.key]: typedValue,
            updated_at: now,
            updated_by: actorRid
          } as never)
          .where((c) => c.id.eq(configRid as never)),
        db.create('admin_audit_log', auditId).content({
          actor: actorRid,
          actor_name: actor.name,
          actor_handle: actor.handle,
          action: 'settings.updated',
          category: 'settings',
          target_type: 'settings',
          target_id: record.key,
          target_label: record.label,
          summary,
          metadata: {
            section: record.section,
            key: record.key,
            value: validated.value
          },
          created_at: now
        })
      )
    } catch {
      return { error: 'Could not save setting right now.' }
    }
    invalidateWorkspaceConfigCache()
    record.value = validated.value
  }

  const sectionRecords = all.filter(
    (r) => r.section === record.section
  )
  return {
    key: record.key,
    value: validated.value,
    changed,
    section: record.section,
    status: buildSectionStatus(record.section, sectionRecords)
  }
}
