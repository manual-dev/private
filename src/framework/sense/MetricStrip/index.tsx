import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface MetricStripProps extends JsxProps {
  cols2?: boolean
  cols3?: boolean
  cols4?: boolean
  class?: string
}

export function MetricStrip({
  cols2 = false,
  cols3 = false,
  cols4 = false,
  class: className,
  children,
  ...rest
}: MetricStripProps): unknown {
  let colClass: string | undefined

  if (cols2) {
    colClass = css.cols2
  } else if (cols3) {
    colClass = css.cols3
  } else if (cols4) {
    colClass = css.cols4
  }

  return (
    <div
      {...rest}
      class={cx(css.root, colClass, className)}
    >
      {children}
    </div>
  )
}
