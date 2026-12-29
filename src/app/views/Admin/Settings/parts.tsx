import { sql } from '#database'
import { Icon } from '#ui'
import { parseSettingOptions } from '../../../lib/workspace.ts'
import * as browser from '../shared/browser.ts'
import * as base from '../shared/layout.css'
import * as css from './style.css'

import type { SettingRecord } from '../../../lib/workspace.ts'

export function SettingField({
  record,
  sectionBadge
}: {
  record: SettingRecord
  sectionBadge?: string
}) {
  const inputId = `set-${record.key}`
  const isToggle = record.input_type === 'toggle'
  const isOn = record.value === 'true'
  const options = record.input_type === 'select' ? parseSettingOptions(record.options_json) : []
  const warnTile = record.key === 'maintenance_mode' && isOn

  return (
    <div class={isToggle ? `${css.settingRow} ${css.settingRowToggle}` : css.settingRow}>
      <span
        class={`${base.iconTileSm} ${
          warnTile ? base.iconTileWarn : isToggle && isOn ? base.iconTileDone : base.iconTile
        }`}
      >
        <Icon name={record.icon || 'sliders-horizontal'} size={14} />
      </span>

      <div class={css.settingCopy}>
        <div class={css.settingLabelLine}>
          <label for={inputId} class={css.settingLabel}>{record.label}</label>
          {sectionBadge ? <span class={base.pill}>{sectionBadge}</span> : null}
        </div>
        {record.description ? <span class={css.settingDesc}>{record.description}</span> : null}
      </div>

      <div class={css.settingControl}>
        {isToggle ? (
          <div class={css.toggleWrap}>
            <input type='hidden' name={`__present_${record.key}`} value='1' />
            <input
              id={inputId}
              name={record.key}
              type='checkbox'
              value='true'
              checked={isOn}
              class={base.switch}
              aria-label={record.label}
            />
          </div>
        ) : record.input_type === 'textarea' ? (
          <textarea
            id={inputId}
            name={record.key}
            required={record.is_required === 1}
            placeholder={record.placeholder || undefined}
            class={base.textarea}
          >{record.value}</textarea>
        ) : record.input_type === 'select' ? (
          <select id={inputId} name={record.key} class={base.select}>
            {(options.includes(record.value) || !record.value ? options : [record.value, ...options]).map((opt) => (
              <option value={opt} selected={record.value === opt}>{opt}</option>
            ))}
          </select>
        ) : record.input_type === 'number' ? (
          record.min_val !== null && record.max_val !== null ? (
            <div class={css.rangeWrap}>
              <div class={css.rangeControl}>
                <input
                  id={inputId}
                  name={record.key}
                  type='range'
                  min={record.min_val}
                  max={record.max_val}
                  step={1}
                  value={record.value}
                  data-output={`${inputId}-val`}
                  oninput={browser.syncRangeValue}
                  class={css.rangeSlider}
                />
                <output id={`${inputId}-val`} for={inputId} class={css.rangeValue}>
                  {record.value}
                </output>
              </div>
              <div class={css.rangeScale}>
                <span>{record.min_val}</span>
                <span>{record.max_val}</span>
              </div>
            </div>
          ) : (
            <input
              id={inputId}
              name={record.key}
              type='number'
              required={record.is_required === 1}
              value={record.value}
              placeholder={record.placeholder || undefined}
              class={base.input}
            />
          )
        ) : (
          <input
            id={inputId}
            name={record.key}
            type={record.input_type === 'email' ? 'email' : record.input_type === 'url' ? 'url' : 'text'}
            required={record.is_required === 1}
            value={record.value}
            placeholder={record.placeholder || undefined}
            class={base.input}
          />
        )}
      </div>
    </div>
  )
}

export function SettingsSaveBar() {
  return (
    <div class={css.saveBar}>
      <button type='submit' class={base.primaryBtn}>
        <Icon name='check' size={13} />
        <span>Save changes</span>
      </button>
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
        <span class={`${base.iconTile} ${base.iconTileAccent}`}>
          <Icon name='download-simple' size={17} />
        </span>
        <div class={css.exportBody}>
          <span class={css.exportTitle}>Export workspace data</span>
          <span class={css.exportDesc}>
            Download members, invites, settings, and activity log as JSON. Passwords and sessions are never included.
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
