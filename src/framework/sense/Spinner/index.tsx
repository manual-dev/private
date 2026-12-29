import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SpinnerProps extends JsxProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  class?: string
}

export function Spinner({
  size = 'md',
  label = 'Loading…',
  class: className,
  ...rest
}: SpinnerProps): unknown {
  return (
    <span
      {...rest}
      role='status'
      aria-label={label}
      class={cx(
        css.root,
        size === 'sm' && css.sm,
        size === 'lg' && css.lg,
        className
      )}
    />
  )
}
