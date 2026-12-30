import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface MeterProps extends JsxProps {
  value: number
  min?: number
  max?: number
  low?: number
  high?: number
  optimum?: number
  label?: string
  readout?: string
  class?: string
}

export function Meter({
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
  label,
  readout,
  class: className,
  ...rest
}: MeterProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
    >
      {label || readout ? (
        <div class={css.head}>
          <span class={css.label}>{label ?? ''}</span>
          {readout ? (
            <span class={css.readout}>{readout}</span>
          ) : null}
        </div>
      ) : null}
      <meter
        value={value}
        min={min}
        max={max}
        low={low}
        high={high}
        optimum={optimum}
        aria-label={label}
        class={css.meter}
      >
        {readout ?? `${value}/${max}`}
      </meter>
    </div>
  )
}
