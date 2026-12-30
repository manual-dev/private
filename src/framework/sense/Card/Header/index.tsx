import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface CardHeaderProps extends JsxProps {
  action?: unknown
  class?: string
}

export function CardHeader({
  action,
  class: className,
  children,
  ...rest
}: CardHeaderProps): unknown {
  return (
    <div
      {...rest}
      class={cx(
        css.header,
        action ? css.headerSplit : undefined,
        className
      )}
    >
      <div class={css.headerCopy}>{children}</div>
      {action ? <div class={css.headerAction}>{action}</div> : null}
    </div>
  )
}
