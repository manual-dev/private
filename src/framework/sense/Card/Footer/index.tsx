import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface CardFooterProps extends JsxProps {
  align?: 'start' | 'end' | 'between'
  class?: string
}

export function CardFooter({
  align = 'end',
  class: className,
  children,
  ...rest
}: CardFooterProps): unknown {
  return (
    <div
      {...rest}
      class={cx(
        css.footer,
        align === 'start' && css.footStart,
        align === 'between' && css.footBetween,
        className
      )}
    >
      {children}
    </div>
  )
}
