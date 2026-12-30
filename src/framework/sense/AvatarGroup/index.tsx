import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface AvatarGroupProps extends JsxProps {
  overflow?: number
  ariaLabel?: string
  class?: string
}

export function AvatarGroup({
  overflow,
  ariaLabel,
  class: className,
  children,
  ...rest
}: AvatarGroupProps): unknown {
  return (
    <div
      {...rest}
      role={ariaLabel ? 'group' : undefined}
      aria-label={ariaLabel}
      class={cx(css.root, className)}
    >
      {children}
      {typeof overflow === 'number' && overflow > 0 ? (
        <span
          class={css.more}
          aria-label={`${overflow} more`}
        >
          +{overflow}
        </span>
      ) : null}
    </div>
  )
}
