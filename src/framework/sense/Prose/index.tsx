import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ProseProps extends JsxProps {
  size?: 'sm' | 'base' | 'lg'
  serif?: boolean
  class?: string
}

export function Prose({
  size = 'base',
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
        size === 'sm' && css.sm,
        size === 'lg' && css.lg,
        serif && css.serif,
        className
      )}
    >
      {children}
    </div>
  )
}
