import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ProgressBarProps extends JsxProps {
  value: number
  max?: number
  label?: string
  showValue?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  class?: string
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  class: className,
  ...rest
}: ProgressBarProps): unknown {
  const pct =
    max > 0
      ? Math.round((Math.min(max, Math.max(0, value)) / max) * 100)
      : 0
  let toneClass: string | undefined

  if (done) {
    toneClass = css.done
  } else if (warn) {
    toneClass = css.warn
  } else if (del) {
    toneClass = css.del
  } else if (accent) {
    toneClass = undefined
  }

  return (
    <div
      {...rest}
      class={cx(css.root, className)}
    >
      {label || showValue ? (
        <div class={css.head}>
          <span class={css.label}>{label ?? ''}</span>
          {showValue ? <span class={css.pct}>{pct}%</span> : null}
        </div>
      ) : null}
      <progress
        value={value}
        max={max}
        aria-label={label}
        class={cx(css.bar, toneClass)}
      >
        {pct}%
      </progress>
    </div>
  )
}
