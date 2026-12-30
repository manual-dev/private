import * as css from './style.css'

import type { JsxProps } from '../../../jsx.ts'

export interface MenuGroupProps extends JsxProps {
  label: string
}

export function MenuGroup({
  label,
  children
}: MenuGroupProps): unknown {
  return (
    <div
      role='group'
      aria-label={label}
      class={css.group}
    >
      <span class={css.groupLabel}>{label}</span>
      {children}
    </div>
  )
}
