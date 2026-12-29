import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TooltipProps extends JsxProps {
  id: string
  content: string
  placement?: 'top' | 'bottom'
  class?: string
}

export function Tooltip({
  id,
  content,
  placement = 'top',
  class: className,
  children,
  ...rest
}: TooltipProps): unknown {
  return (
    <span {...rest} class={cx(css.wrap, className)}>
      <span class={css.trigger} aria-describedby={id}>
        {children}
      </span>
      <span
        id={id}
        role='tooltip'
        class={cx(css.tip, placement === 'bottom' && css.bottom)}
      >
        {content}
      </span>
    </span>
  )
}
