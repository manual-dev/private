import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TopbarProps extends JsxProps {
  start?: unknown
  center?: unknown
  end?: unknown
  sticky?: boolean
  bordered?: boolean
  class?: string
}

export function Topbar({
  start,
  center,
  end,
  sticky = true,
  bordered = true,
  class: className,
  children,
  ...rest
}: TopbarProps): unknown {
  return (
    <header
      {...rest}
      class={cx(
        css.root,
        sticky && css.sticky,
        bordered && css.bordered,
        className
      )}
    >
      {children ?? (
        <>
          <div class={css.slot}>{start}</div>
          <div class={cx(css.slot, css.center)}>{center}</div>
          <div class={cx(css.slot, css.end)}>{end}</div>
        </>
      )}
    </header>
  )
}
