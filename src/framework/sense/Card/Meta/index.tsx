import { cx } from '../../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../../jsx.ts'

export interface CardMetaProps extends JsxProps {
  compact?: boolean
  divided?: boolean
  class?: string
}

export function CardMeta({
  compact = false,
  divided = false,
  class: className,
  children,
  ...rest
}: CardMetaProps): unknown {
  return (
    <div
      {...rest}
      class={cx(
        css.root,
        compact && css.compact,
        divided && css.divided,
        className
      )}
    >
      {children}
    </div>
  )
}
