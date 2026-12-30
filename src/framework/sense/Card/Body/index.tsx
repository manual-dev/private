import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface CardBodyProps extends JsxProps {
  class?: string
}

export function CardBody({
  class: className,
  children,
  ...rest
}: CardBodyProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.body, className)}
    >
      {children}
    </div>
  )
}
