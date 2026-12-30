import { cx } from '../../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../../jsx.ts'

export interface CardActionsProps extends JsxProps {
  end?: boolean
  between?: boolean
  divided?: boolean
  compact?: boolean
  class?: string
}

export function CardActions({
  end = false,
  between = false,
  divided = true,
  compact = false,
  class: className,
  children,
  ...rest
}: CardActionsProps): unknown {
  const alignClass = end && !between ? css.end : css.between

  return (
    <div
      {...rest}
      class={cx(
        css.root,
        alignClass,
        divided && css.divided,
        compact && css.compact,
        className
      )}
    >
      {children}
    </div>
  )
}
