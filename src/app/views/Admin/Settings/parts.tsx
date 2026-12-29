import { sql } from '#database'
import { Icon } from '#ui'
import { parseSettingOptions } from '../../../lib/workspace.ts'
import * as browser from '../shared/browser.ts'
import * as base from '../shared/layout.css'
import { actionUrl } from '../shared/settings.ts'
import { saveSettingAction } from './api.ts'
import * as css from './style.css'

import type { SettingRecord } from '../../../lib/workspace.ts'

function unitForSetting(key: string): string {
  if (key.includes('days') || key.includes('ttl')) return 'days'
  if (key.includes('length') || key.includes('chars')) return 'chars'
  if (key.includes('sessions')) return 'max'
  return ''
}

export function SettingField({
  record,
  sectionBadge
}: {
  record: SettingRecord
  sectionBadge?: string
}) {
  const inputId = `set-${record.key}`
  const isToggle = record.input_type === 'toggle'
  const isTextarea = record.input_type === 'textarea'
  const isOn = record.value === 'true'
  const options = record.input_type === 'select' ? parseSettingOptions(record.options_json) : []
  const warnTile = record.key === 'maintenance_mode' && isOn
  const unit = unitForSetting(record.key)
  const minVal = record.min_val ?? 0
  const maxVal = record.max_val ?? 100
  const numVal = Number(record.value)
  const pct =
    maxVal > minVal && Number.isFinite(numVal)
      ? Math.max(0, Math.min(100, ((numVal - minVal) / (maxVal - minVal)) * 100))
      : 0
  const saveUrl = actionUrl(saveSettingAction, '/api?fn=admin/settings/saveSettingAction')

  return (
    <div
      data-setting-row=''
      class={isTextarea ? `${css.settingRow} ${css.settingRowWide}` : css.settingRow}
    >
      <span class={warnTile ? `${css.rowIcon} ${css.rowIconWarn}` : css.rowIcon}>
        <Icon name={record.icon || 'sliders-horizontal'} size={14} />
      </span>

      <div class={css.settingCopy}>
        <div class={css.settingLabelLine}>
          <label for={inputId} class={css.settingLabel}>{record.label}</label>
          {sectionBadge ? <span class={base.pill}>{sectionBadge}</span> : null}
          <span class={css.settingState} aria-hidden='true' />
        </div>
        {record.description ? <span class={css.settingDesc}>{record.description}</span> : null}
        <span class={css.settingError} data-setting-error='' hidden />
      </div>

      <div class={css.settingControl}>
        {isToggle ? (
          <div class={css.toggleWrap}>
            <input
              id={inputId}
              type='checkbox'
              checked={isOn}
              class={base.switch}
              aria-label={record.label}
              data-setting-key={record.key}
              data-save-url={saveUrl}
              onchange={browser.saveSettingControl}
            />
          </div>
        ) : isTextarea ? (
          <textarea
            id={inputId}
            required={record.is_required === 1}
            placeholder={record.placeholder || undefined}
            class={base.textarea}
            data-setting-key={record.key}
            data-save-url={saveUrl}
            onchange={browser.saveSettingControl}
          >{record.value}</textarea>
        ) : record.input_type === 'select' ? (
          <div class={`${base.selectWrap} ${css.selectCompact}`}>
            <select
              id={inputId}
              class={base.select}
              data-setting-key={record.key}
              data-save-url={saveUrl}
              onchange={browser.saveSettingControl}
            >
              {(options.includes(record.value) || !record.value ? options : [record.value, ...options]).map((opt) => (
                <option value={opt} selected={record.value === opt}>{opt}</option>
              ))}
            </select>
            <Icon name='caret-down' size={12} class={base.selectChevron} />
          </div>
        ) : record.input_type === 'number' ? (
          record.min_val !== null && record.max_val !== null ? (
            <div class={css.rangeWrap}>
              <div class={css.rangeTrackGroup}>
                <input
                  id={inputId}
                  type='range'
                  min={minVal}
                  max={maxVal}
                  step={1}
                  value={record.value}
                  style={`--pct: ${pct}%`}
                  data-output={`${inputId}-val`}
                  data-unit={unit}
                  data-setting-key={record.key}
                  data-save-url={saveUrl}
                  oninput={browser.syncRangeValue}
                  onchange={browser.saveSettingControl}
                  class={css.rangeSlider}
                />
                <div class={css.rangeScale}>
                  <span>{minVal}</span>
                  <span>{maxVal}</span>
                </div>
              </div>
              <output id={`${inputId}-val`} for={inputId} class={css.rangeValue}>
                {unit ? `${record.value} ${unit}` : record.value}
              </output>
            </div>
          ) : (
            <input
              id={inputId}
              type='number'
              required={record.is_required === 1}
              value={record.value}
              placeholder={record.placeholder || undefined}
              class={base.input}
              data-setting-key={record.key}
              data-save-url={saveUrl}
              onchange={browser.saveSettingControl}
              onkeydown={browser.handleSettingKeydown}
            />
          )
        ) : (
          <input
            id={inputId}
            type={record.input_type === 'email' ? 'email' : record.input_type === 'url' ? 'url' : 'text'}
            required={record.is_required === 1}
            value={record.value}
            placeholder={record.placeholder || undefined}
            class={base.input}
            data-setting-key={record.key}
            data-save-url={saveUrl}
            onchange={browser.saveSettingControl}
            onkeydown={browser.handleSettingKeydown}
          />
        )}
      </div>
    </div>
  )
}

async function buildWorkspaceExportJson(): Promise<string> {
  const [[users], [invites], [settings], [activity]] = await Promise.all([
    sql`
      SELECT id, email, name, handle, role, location, tz, joined, verified, is_admin, status, created_at
      FROM users
      ORDER BY created_at ASC
    `,
    sql`
      SELECT id, code, email, role, max_uses, uses, note, created_at, expires_at, revoked_at
      FROM admin_invites
      ORDER BY created_at DESC
    `,
    sql`SELECT key, section, value, updated_at FROM admin_settings ORDER BY section ASC, sort_order ASC`,
    sql`
      SELECT actor_name, actor_handle, action, category, target_label, summary, created_at
      FROM admin_audit_logs
      ORDER BY created_at DESC
      LIMIT 500
    `
  ])

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      users: users ?? [],
      invites: invites ?? [],
      settings: settings ?? [],
      activity: activity ?? []
    },
    null,
    2
  )
}

export async function ExportDataCard() {
  const exportJson = await buildWorkspaceExportJson()
  return (
    <>
      <section class={css.exportCard}>
        <div class={css.exportBody}>
          <span class={css.exportTitle}>Export workspace data</span>
          <span class={css.exportDesc}>
            Download members, invites, settings, and activity log as JSON. Passwords and sessions are excluded.
          </span>
        </div>
        <button
          type='button'
          class={base.ghostBtn}
          data-payload-id='workspace-export-json'
          data-filename={`workspace-export-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={browser.downloadPayload}
        >
          <Icon name='download-simple' size={13} />
          <span>Download JSON</span>
        </button>
      </section>
      <pre id='workspace-export-json' hidden>{exportJson}</pre>
    </>
  )
}
