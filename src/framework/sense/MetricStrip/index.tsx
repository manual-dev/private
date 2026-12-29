import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface MetricStripProps extends JsxProps {
  columns?: number
  class?: string
}

export function MetricStrip({
  columns,
  class: className,
  children,
  ...rest
}: MetricStripProps): unknown {
  const style =
    columns && columns > 0
      ? `grid-template-columns:repeat(${columns},minmax(0,1fr))`
      : undefined

  return (
    <div {...rest} style={style} class={cx(css.root, className)}>
      {children}
    </div>
  )
}
