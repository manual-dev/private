import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TimestampProps extends JsxProps {
  value: string | Date
  label?: string
  class?: string
}

export function Timestamp({
  value,
  label,
  class: className,
  children,
  ...rest
}: TimestampProps): unknown {
  const iso = value instanceof Date ? value.toISOString() : value
  const text = children ?? label ?? iso

  return (
    <time
      {...rest}
      datetime={iso}
      title={iso}
      class={cx(css.root, className)}
    >
      {text}
    </time>
  )
}
