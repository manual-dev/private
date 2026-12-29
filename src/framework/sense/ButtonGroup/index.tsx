import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ButtonGroupProps extends JsxProps {
  attached?: boolean
  align?: 'start' | 'end' | 'center'
  ariaLabel?: string
  class?: string
}

export function ButtonGroup({
  attached = false,
  align = 'start',
  ariaLabel,
  class: className,
  children,
  ...rest
}: ButtonGroupProps): unknown {
  return (
    <div
      {...rest}
      role='group'
      aria-label={ariaLabel}
      class={cx(
        css.root,
        attached && css.attached,
        align === 'end' && css.end,
        align === 'center' && css.center,
        className
      )}
    >
      {children}
    </div>
  )
}
