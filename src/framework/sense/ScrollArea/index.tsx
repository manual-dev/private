import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ScrollAreaProps extends JsxProps {
  axis?: 'y' | 'x' | 'both'
  class?: string
}

export function ScrollArea({
  axis = 'y',
  class: className,
  children,
  ...rest
}: ScrollAreaProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-axis={axis}
    >
      {children}
    </div>
  )
}
