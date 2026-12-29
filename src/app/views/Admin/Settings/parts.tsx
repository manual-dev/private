import { formatRelativeTime } from '../shared/audit.ts'
import * as base from '../shared/layout.css'
import * as css from './style.css'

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
    <div class={css.row}>
      <div class={css.copy}>
        {htmlFor ? (
          <label class={css.title} htmlFor={htmlFor}>{title}</label>
        ) : (
          <span class={css.title}>{title}</span>
        )}
        <span class={css.desc}>{description}</span>
      </div>
      <div class={css.control}>{children}</div>
    </div>
  )
}

export function SettingToggle({
  id,
  name,
  checked,
  label
}: {
  id: string
  name: string
  checked: boolean
  label: string
}) {
  return (
    <label class={base.checkboxRow} htmlFor={id}>
      <input
        id={id}
        name={name}
        type='checkbox'
        class={base.checkbox}
        checked={checked}
      />
      <span>{label}</span>
    </label>
  )
}

export function SettingsFooter({ lastUpdatedAt }: { lastUpdatedAt: number | null }) {
  return (
    <div class={css.footer}>
      <span class={base.hint}>
        {lastUpdatedAt
          ? `Last saved ${formatRelativeTime(lastUpdatedAt)}.`
          : 'Changes take effect immediately.'}
      </span>
      <button type='submit' class={base.primaryBtn}>Save changes</button>
    </div>
  )
}
