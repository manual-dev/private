import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface CardTitleProps extends JsxProps {
  as?: 'h2' | 'h3' | 'h4'
  class?: string
}

export function CardTitle({
  as = 'h3',
  class: className,
  children,
  ...rest
}: CardTitleProps): unknown {
  const Tag = as

  return (
    <Tag
      {...rest}
      class={cx(css.title, className)}
    >
      {children}
    </Tag>
  )
}
