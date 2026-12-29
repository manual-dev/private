import { Icon } from '#ui'
import { ADMIN_SETTINGS_TABS, formatRelativeTime } from '../types.ts'
import * as css from '../style.css'

import type { SettingsSectionKey } from '../types.ts'

export function SettingsTabs({ active }: { active: SettingsSectionKey }) {
  return (
    <div class={css.toolbar}>
      <nav class={css.tabBar} aria-label='Settings sections'>
        {ADMIN_SETTINGS_TABS.map((tab) => (
          <a
            href={tab.href}
            class={tab.key === active ? `${css.tab} ${css.tabActive}` : css.tab}
            aria-current={tab.key === active ? 'page' : undefined}
          >
            <Icon name={tab.icon} size={13} />
            <span>{tab.label}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}

export function SettingRow({
  title,
  description,
  htmlFor,
  children
}: {
  title: string
  description: string
  htmlFor?: string
  children?: unknown
}) {
  return (
    <div class={css.settingRow}>
      <div class={css.settingCopy}>
        {htmlFor ? (
          <label class={css.settingTitle} htmlFor={htmlFor}>{title}</label>
        ) : (
          <span class={css.settingTitle}>{title}</span>
        )}
        <span class={css.settingDesc}>{description}</span>
      </div>
      <div>{children}</div>
    </div>
  )
}

export function SettingToggle({
  name,
  id,
  checked,
  label
}: {
  name: string
  id: string
  checked: boolean
  label: string
}) {
  return (
    <label class={css.toggleRow} htmlFor={id}>
      <input
        id={id}
        name={name}
        type='checkbox'
        class={css.checkbox}
        checked={checked}
      />
      <span class={css.hint}>{label}</span>
    </label>
  )
}

export function SettingsSaveBar({ lastUpdatedAt }: { lastUpdatedAt: number | null }) {
  return (
    <div class={css.saveBar}>
      <span class={css.hint}>
        {lastUpdatedAt
          ? `Last updated ${formatRelativeTime(lastUpdatedAt)}`
          : 'Changes take effect immediately and are recorded in the audit log.'}
      </span>
      <button type='submit' class={css.primaryBtn}>
        <Icon name='check' size={14} />
        <span>Save changes</span>
      </button>
    </div>
  )
}
