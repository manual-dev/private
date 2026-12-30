import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface StatProps extends JsxProps {
  label: string
  value: string | number
  delta?: string
  deltaTone?: 'muted' | 'done' | 'warn' | 'del'
  class?: string
}

export function Stat({
  label,
  value,
  delta,
  deltaTone = 'muted',
  class: className,
  ...rest
}: StatProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
    >
      <span class={css.label}>{label}</span>
      <span class={css.value}>{value}</span>
      {delta ? (
        <span
          class={cx(
            css.delta,
            deltaTone === 'done' && css.done,
            deltaTone === 'warn' && css.warn,
            deltaTone === 'del' && css.del
          )}
        >
          {delta}
        </span>
      ) : null}
    </div>
  )
}
