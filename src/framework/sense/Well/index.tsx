import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface WellProps extends JsxProps {
  padding?: 'sm' | 'md' | 'lg'
  class?: string
}

export function Well({
  padding = 'md',
  class: className,
  children,
  ...rest
}: WellProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-pad={padding}
    >
      {children}
    </div>
  )
}
