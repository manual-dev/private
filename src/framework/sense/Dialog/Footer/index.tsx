import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface DialogFooterProps extends JsxProps {
  align?: 'start' | 'end' | 'between'
  class?: string
}

export function DialogFooter({
  align = 'end',
  class: className,
  children,
  ...rest
}: DialogFooterProps): unknown {
  return (
    <footer
      {...rest}
      class={cx(
        css.footer,
        align === 'start' && css.footStart,
        align === 'between' && css.footBetween,
        className
      )}
    >
      {children}
    </footer>
  )
}
