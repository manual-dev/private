import { getOrm, idStr } from '#db'
import {
  Button,
  Input,
  NumberInput,
  RangeSlider,
  Select,
  Switch,
  Tag,
  Textarea
} from '#sense'
import { Icon } from '#ui'
import * as sharedBrowser from '../shared/browser.ts'
import { actionUrl } from '../shared/settings.ts'
import * as api from './api.ts'
import * as css from './style.css'

import type { SettingRecord } from '../../../lib/workspace.ts'

function unitForSetting(key: string): string {
  if (key.includes('days') || key.includes('ttl')) {
    return 'days'
  }
  if (key.includes('length') || key.includes('chars')) {
    return 'chars'
  }
  if (key.includes('sessions')) {
    return 'max'
  }
  return ''
}

function textInputType(inputType: string): 'email' | 'url' | 'text' {
  if (inputType === 'email') {
    return 'email'
  }
  if (inputType === 'url') {
    return 'url'
  }
  return 'text'
}

function renderSettingControl(
  record: SettingRecord,
  inputId: string,
  saveUrl: string,
  options: string[],
  unit: string
) {
  const isOn = record.value === 'true'
  const minVal = record.min_val ?? 0
  const maxVal = record.max_val ?? 100
  const numVal = Number(record.value)

  if (record.input_type === 'toggle') {
    return (
      <div class={css.toggleWrap}>
        <Switch
          id={inputId}
          checked={isOn}
          ariaLabel={record.label}
          data-setting-key={record.key}
          data-save-url={saveUrl}
          onchange={sharedBrowser.saveSettingControl}
        />
      </div>
    )
  }

  if (record.input_type === 'textarea') {
    return (
      <Textarea
        id={inputId}
        required={record.is_required}
        placeholder={record.placeholder || undefined}
        data-setting-key={record.key}
        data-save-url={saveUrl}
        onchange={sharedBrowser.saveSettingControl}
      >
        {record.value}
      </Textarea>
    )
  }

  if (record.input_type === 'select') {
    const selectOptions =
      options.includes(record.value) || !record.value
        ? options
        : [record.value, ...options]
    return (
      <div class={css.selectCompact}>
        <Select
          id={inputId}
          value={record.value}
          options={selectOptions.map((opt) => ({
            value: opt,
            label: opt
          }))}
          data-setting-key={record.key}
          data-save-url={saveUrl}
          onchange={sharedBrowser.saveSettingControl}
        />
      </div>
    )
  }

  if (record.input_type === 'number') {
    if (record.min_val !== null && record.max_val !== null) {
      return (
        <RangeSlider
          id={inputId}
          min={minVal}
          max={maxVal}
          step={1}
          value={Number.isFinite(numVal) ? numVal : minVal}
          unit={unit}
          data-setting-key={record.key}
          data-save-url={saveUrl}
          onchange={sharedBrowser.saveSettingControl}
        />
      )
    }
    return (
      <NumberInput
        id={inputId}
        required={record.is_required}
        value={Number.isFinite(numVal) ? numVal : undefined}
        placeholder={record.placeholder || undefined}
        data-setting-key={record.key}
        data-save-url={saveUrl}
        onchange={sharedBrowser.saveSettingControl}
        onkeydown={sharedBrowser.handleSettingKeydown}
      />
    )
  }

  return (
    <Input
      id={inputId}
      type={textInputType(record.input_type)}
      required={record.is_required}
      value={record.value}
      placeholder={record.placeholder || undefined}
      data-setting-key={record.key}
      data-save-url={saveUrl}
      onchange={sharedBrowser.saveSettingControl}
      onkeydown={sharedBrowser.handleSettingKeydown}
    />
  )
}

export function SettingField({
  record,
  sectionBadge
}: {
  record: SettingRecord
  sectionBadge?: string
}) {
  const inputId = `set-${record.key}`
  const isTextarea = record.input_type === 'textarea'
  const isOn = record.value === 'true'
  const options =
    record.input_type === 'select' ? record.options : []
  const warnTile = record.key === 'maintenance_mode' && isOn
  const unit = unitForSetting(record.key)
  const saveUrl = actionUrl(
    api.saveSettingAction,
    '/api?fn=admin/settings/saveSettingAction'
  )

  return (
    <div
      data-setting-row=''
      class={css.settingRow}
      data-wide={isTextarea ? 'true' : undefined}
    >
      <span
        class={css.rowIcon}
        data-tone={warnTile ? 'warn' : undefined}
      >
        <Icon
          name={record.icon || 'sliders-horizontal'}
          size={14}
        />
      </span>

      <div class={css.settingCopy}>
        <div class={css.settingLabelLine}>
          <label
            for={inputId}
            class={css.settingLabel}
          >
            {record.label}
          </label>
          {sectionBadge ? <Tag>{sectionBadge}</Tag> : null}
          <span
            class={css.settingState}
            aria-hidden='true'
          />
        </div>
        {record.description ? (
          <span class={css.settingDesc}>{record.description}</span>
        ) : null}
        <span
          class={css.settingError}
          data-setting-error=''
          hidden
        />
      </div>

      <div class={css.settingControl}>
        {renderSettingControl(
          record,
          inputId,
          saveUrl,
          options,
          unit
        )}
      </div>
    </div>
  )
}

async function buildWorkspaceExportJson(): Promise<string> {
  const db = await getOrm()
  const [users, invites, settings, activity] = await db.batch(
    db
      .select('user')
      .orderBy((u) => u.created_at, 'ASC')
      .return((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        handle: u.handle,
        role: u.role,
        location: u.location,
        tz: u.tz,
        joined: u.joined,
        verified: u.verified,
        is_admin: u.is_admin,
        status: u.status,
        created_at: u.created_at
      })),
    db
      .select('admin_invite')
      .orderBy((i) => i.created_at, 'DESC')
      .return((i) => ({
        id: i.id,
        code: i.code,
        email: i.email,
        role: i.role,
        max_uses: i.max_uses,
        uses: i.uses,
        note: i.note,
        created_at: i.created_at,
        expires_at: i.expires_at,
        revoked_at: i.revoked_at
      })),
    db
      .select('admin_setting')
      .orderBy((s) => s.section, 'ASC')
      .orderBy((s) => s.sort_order, 'ASC')
      .return((s) => ({
        key: s.key,
        section: s.section,
        value: s.value,
        updated_at: s.updated_at
      })),
    db
      .select('admin_audit_log')
      .orderBy((a) => a.created_at, 'DESC')
      .limit(500)
      .return((a) => ({
        actor_name: a.actor_name,
        actor_handle: a.actor_handle,
        action: a.action,
        category: a.category,
        target_label: a.target_label,
        summary: a.summary,
        created_at: a.created_at
      }))
  )

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      users: users.map((u) => ({ ...u, id: idStr(u.id) })),
      invites: invites.map((i) => ({ ...i, id: idStr(i.id) })),
      settings,
      activity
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
            Download members, invites, settings, and activity log as
            JSON. Passwords and sessions are excluded.
          </span>
        </div>
        <Button
          ghost
          sm
          leading={
            <Icon
              name='download-simple'
              size={13}
            />
          }
          data-payload-id='workspace-export-json'
          data-filename={`workspace-export-${new Date().toISOString().slice(0, 10)}.json`}
          onclick={sharedBrowser.downloadPayload}
        >
          Download JSON
        </Button>
      </section>
      <pre
        id='workspace-export-json'
        hidden
      >
        {exportJson}
      </pre>
    </>
  )
}
