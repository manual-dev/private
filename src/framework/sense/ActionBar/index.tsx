import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ActionBarProps extends JsxProps {
  start?: unknown
  end?: unknown
  bordered?: boolean
  ariaLabel?: string
  class?: string
}

export function ActionBar({
  start,
  end,
  bordered = false,
  ariaLabel,
  class: className,
  children,
  ...rest
}: ActionBarProps): unknown {
  return (
    <div
      {...rest}
      role={ariaLabel ? 'toolbar' : undefined}
      aria-label={ariaLabel}
      class={cx(css.root, bordered && css.bordered, className)}
    >
      {children ? (
        children
      ) : (
        <>
          <div class={css.group}>{start}</div>
          <div class={cx(css.group, css.end)}>{end}</div>
        </>
      )}
    </div>
  )
}
