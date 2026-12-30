import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface DialogBodyProps extends JsxProps {
  class?: string
}

export function DialogBody({
  class: className,
  children,
  ...rest
}: DialogBodyProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.body, className)}
    >
      {children}
    </div>
  )
}
