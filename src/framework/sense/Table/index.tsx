import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TableProps extends JsxProps {
  caption?: string
  stickyHeader?: boolean
  dense?: boolean
  class?: string
}

export function Table({
  caption,
  stickyHeader = false,
  dense = false,
  class: className,
  children,
  ...rest
}: TableProps): unknown {
  return (
    <div class={cx(css.scroll, className)}>
      <table
        {...rest}
        class={cx(
          css.table,
          stickyHeader && css.sticky,
          dense && css.dense
        )}
      >
        {caption ? (
          <caption class={css.caption}>{caption}</caption>
        ) : null}
        {children}
      </table>
    </div>
  )
}
