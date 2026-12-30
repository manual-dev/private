import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ProseProps extends JsxProps {
  sm?: boolean
  lg?: boolean
  serif?: boolean
  class?: string
}

export function Prose({
  sm = false,
  lg = false,
  serif = false,
  class: className,
  children,
  ...rest
}: ProseProps): unknown {
  return (
    <div
      {...rest}
      class={cx(
        css.root,
        sm && css.sm,
        lg && css.lg,
        serif && css.serif,
        className
      )}
    >
      {children}
    </div>
  )
}
