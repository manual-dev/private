import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface VisuallyHiddenProps extends JsxProps {
  class?: string
}

export function VisuallyHidden({
  class: className,
  children,
  ...rest
}: VisuallyHiddenProps): unknown {
  return (
    <span
      {...rest}
      class={cx(css.root, className)}
    >
      {children}
    </span>
  )
}
