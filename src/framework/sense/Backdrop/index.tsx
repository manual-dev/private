import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface BackdropProps extends JsxProps {
  visible?: boolean
  class?: string
}

export function Backdrop({
  visible = false,
  class: className,
  children,
  ...rest
}: BackdropProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-open={visible ? 'true' : 'false'}
      aria-hidden='true'
    >
      {children}
    </div>
  )
}
