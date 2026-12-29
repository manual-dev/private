import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface KbdProps extends JsxProps {
  class?: string
}

export function Kbd({
  class: className,
  children,
  ...rest
}: KbdProps): unknown {
  return (
    <kbd
      {...rest}
      class={cx(css.root, className)}
    >
      {children}
    </kbd>
  )
}
