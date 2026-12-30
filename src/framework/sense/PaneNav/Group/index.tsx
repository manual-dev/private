import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface NavGroupProps extends JsxProps {
  label?: string
  count?: string | number
  class?: string
}

export function NavGroup({
  label,
  count,
  class: className,
  children,
  ...rest
}: NavGroupProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.group, className)}
    >
      {label ? (
        <div
          class={
            count !== undefined ? css.groupHeadSplit : css.groupHead
          }
        >
          <span class={css.groupLabel}>{label}</span>
          {count !== undefined ? (
            <span
              class={css.groupCount}
              data-group-count=''
            >
              {count}
            </span>
          ) : null}
        </div>
      ) : null}
      <div class={css.groupItems}>{children}</div>
    </div>
  )
}
